/** Replace {name} placeholders in a translated string. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

/** Locale-aware number formatting with a fixed number of fraction digits. */
export function formatNumber(value: number, locale: string, digits = 0): string {
  // Western digits in every language, so counters match the digits used in the texts.
  const tag = locale.includes('-u-') ? locale : `${locale}-u-nu-latn`;
  return new Intl.NumberFormat(tag, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}
