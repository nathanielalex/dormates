export const DEFAULT_CURRENCY = "IDR";

export function formatCurrency(amount: number, currency?: string): string {
  const code = currency?.trim().toUpperCase() || DEFAULT_CURRENCY;
  return `${code} ${amount.toLocaleString("en-US")}`;
}

export function formatRentPeriod(period?: string): string {
  return (period?.trim() || "month").replace(/ly$/i, "");
}
