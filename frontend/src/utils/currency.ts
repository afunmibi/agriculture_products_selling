const USD_TO_NGN = 1500;

export function formatCurrency(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  const naira = num * USD_TO_NGN;
  return `₦${naira.toLocaleString('en-NG', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function formatCurrencyWithDecimal(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  const naira = num * USD_TO_NGN;
  return `₦${naira.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
