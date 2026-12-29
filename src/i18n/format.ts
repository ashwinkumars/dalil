/** Replace {placeholders} in a template string. */
export function fmt(template: string, vars: Record<string, string | number> = {}): string {
  return template
    .replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`))
    // English only: "in UAE" reads as "in the UAE"
    .replace(/\b(in|to|of|for|from|with|across|outside|leaving|Why|than) (UAE|UK|USA)\b/g, "$1 the $2");
}

export function money(amount: number, currency: string, intl: string, compact = false): string {
  try {
    return new Intl.NumberFormat(intl, {
      style: "currency",
      currency,
      maximumFractionDigits: amount >= 100 || compact ? 0 : 2,
      notation: compact && amount >= 100000 ? "compact" : "standard",
      trailingZeroDisplay: "stripIfInteger",
    } as Intl.NumberFormatOptions).format(amount);
  } catch {
    return `${currency} ${Math.round(amount).toLocaleString()}`;
  }
}

export function num(n: number, intl: string) {
  return new Intl.NumberFormat(intl).format(n);
}
