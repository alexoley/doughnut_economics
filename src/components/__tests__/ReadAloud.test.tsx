import { cleanup, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pickVoice, ReadAloudButton } from '../molecules/ReadAloudButton';
import { renderWithProviders } from '../../test/render';

class FakeUtterance {
  lang = '';
  voice: unknown = null;
  rate = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public text: string) {}
}

const voice = (lang: string) => ({ lang, name: lang }) as SpeechSynthesisVoice;

// jsdom has no layout: give elements a parent box and innerText so the page has something to read.
const proto = HTMLElement.prototype;
const saved = ['offsetParent', 'innerText'].map((k) => [k, Object.getOwnPropertyDescriptor(proto, k)] as const);

function installSpeech(voices: SpeechSynthesisVoice[]) {
  const synth = {
    getVoices: vi.fn(() => voices),
    speak: vi.fn(),
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  Object.defineProperty(proto, 'offsetParent', { get: () => document.body, configurable: true });
  Object.defineProperty(proto, 'innerText', {
    get(this: HTMLElement) {
      return this.textContent ?? '';
    },
    configurable: true,
  });
  return synth;
}

function renderPage() {
  return renderWithProviders(
    <main id="main">
      <h1>A heading</h1>
      <p>A paragraph to read.</p>
      <ReadAloudButton />
    </main>,
  );
}

afterEach(() => {
  cleanup();
  delete (window as { speechSynthesis?: unknown }).speechSynthesis;
  vi.unstubAllGlobals();
  for (const [k, d] of saved) {
    if (d) Object.defineProperty(proto, k, d);
    else delete (proto as unknown as Record<string, unknown>)[k];
  }
});

describe('Read aloud', () => {
  it('picks a voice by exact locale, then by language, and never another language', () => {
    expect(pickVoice([voice('en-US'), voice('uk_UA')], 'uk-UA')?.lang).toBe('uk_UA');
    expect(pickVoice([voice('en-US')], 'en-GB')?.lang).toBe('en-US');
    expect(pickVoice([voice('fr-FR'), voice('en-GB')], 'uk-UA')).toBeUndefined();
  });

  it('reads the page, pauses, continues and stops, keeping focus on a control', async () => {
    const synth = installSpeech([voice('en-GB')]);
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Read aloud' }));
    expect(synth.speak).toHaveBeenCalledTimes(2);
    expect((synth.speak.mock.calls[0][0] as FakeUtterance).text).toBe('A heading');

    await user.click(screen.getByRole('button', { name: 'Pause reading' }));
    expect(synth.pause).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Continue reading' }));
    expect(synth.resume).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Stop reading' }));
    expect(synth.cancel).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Stop reading' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Read aloud' })).toHaveFocus();
  });

  it('says so plainly when the device has no voice for the language', async () => {
    const synth = installSpeech([voice('fr-FR')]);
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Read aloud' }));
    expect(synth.speak).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(/no voice for this language/i);
  });
});
