#!/usr/bin/env node
/**
 * Fails when a site text uses a banned word (see banned-words.mjs).
 * Reads every string literal in src/content and, with the English rules, in
 * components and pages. Comments are skipped, so code notes may quote the words.
 * Usage: node scripts/check-words.mjs
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { BANNED } from './banned-words.mjs';

const ROOT = new URL('..', import.meta.url).pathname;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** String literals with their line numbers; comments and code are skipped. */
function strings(src) {
  const out = [];
  let i = 0;
  let line = 1;
  const stack = []; // template nesting: brace depth inside ${ }
  let depth = 0;
  const readQuoted = (q) => {
    const start = line;
    let s = '';
    i++;
    while (i < src.length && src[i] !== q) {
      if (src[i] === '\\') {
        s += src[i + 1] ?? '';
        i += 2;
        continue;
      }
      if (src[i] === '\n') line++;
      s += src[i++];
    }
    i++;
    out.push({ text: s, line: start });
  };
  const readTemplate = () => {
    const start = line;
    let s = '';
    while (i < src.length) {
      const c = src[i];
      if (c === '\\') {
        s += src[i + 1] ?? '';
        i += 2;
      } else if (c === '`') {
        i++;
        out.push({ text: s, line: start });
        return false;
      } else if (c === '$' && src[i + 1] === '{') {
        i += 2;
        out.push({ text: s, line: start });
        stack.push(depth);
        depth = 0;
        return true;
      } else {
        if (c === '\n') line++;
        s += c;
        i++;
      }
    }
    return false;
  };
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === '\n') {
      line++;
      i++;
    } else if (c === '/' && n === '/') {
      while (i < src.length && src[i] !== '\n') i++;
    } else if (c === '/' && n === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
        if (src[i] === '\n') line++;
        i++;
      }
      i += 2;
    } else if (c === "'" || c === '"') {
      readQuoted(c);
    } else if (c === '`') {
      i++;
      readTemplate();
    } else if (c === '{') {
      depth++;
      i++;
    } else if (c === '}') {
      if (depth === 0 && stack.length) {
        depth = stack.pop();
        i++;
        readTemplate();
      } else {
        depth--;
        i++;
      }
    } else {
      i++;
    }
  }
  return out;
}

/** Language of a content file from its name: en.ts, extra/sandbox-uk.ts … */
const langOf = (file) => /(?:^|[/-])(en|uk|ru|es|fr|pt|id|zh|hi|bn|ar)\.ts$/.exec(file)?.[1];

const files = [
  ...walk(join(ROOT, 'src/content')).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts')).map((f) => [f, langOf(f)]),
  ...[...walk(join(ROOT, 'src/components')), ...walk(join(ROOT, 'src/pages'))]
    .filter((f) => f.endsWith('.tsx') && !f.includes('__tests__'))
    .map((f) => [f, 'en']),
];

let hits = 0;
let checked = 0;
for (const [file, lang] of files) {
  const re = lang && BANNED[lang];
  if (!re) continue;
  for (const { text, line } of strings(readFileSync(file, 'utf8'))) {
    checked++;
    const m = re.exec(text);
    if (m) {
      hits++;
      console.log(`${relative(ROOT, file)}:${line}  «${m[0]}»  ${text.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}`);
    }
  }
}
console.log(`${checked} strings checked in ${files.length} files: ${hits ? `${hits} banned word(s) found` : 'no banned words'}.`);
process.exit(hits ? 1 : 0);
