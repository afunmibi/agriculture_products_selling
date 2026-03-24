const formatNaira = (amount: number, minimumFractionDigits: number, maximumFractionDigits: number) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(amount);

export function formatCurrency(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return formatNaira(num, 0, 0);
}

export function formatCurrencyWithDecimal(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return formatNaira(num, 2, 2);
}
