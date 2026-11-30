/** Replace {placeholders} in a template string. */
export function fmt(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

export function money(amount: number, currency: string, intl: string, compact = false): string {
  try {
    return new Intl.NumberFormat(intl, {
      style: "currency",
      currency,
      maximumFractionDigits: amount >= 100 || compact ? 0 : 2,
      notation: compact && amount >= 100000 ? "compact" : "standard",
    }).format(amount);
  } catch {
    return `${currency} ${Math.round(amount).toLocaleString()}`;
  }
}

export function num(n: number, intl: string) {
  return new Intl.NumberFormat(intl).format(n);
}
