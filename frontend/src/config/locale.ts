// Clinic locale / regional configuration
// Change these values to switch currency and phone format across the app.

export const CURRENCY_SYMBOL = '₱';
export const CURRENCY_CODE = 'PHP';
export const CURRENCY_NAME = 'Philippine Peso';

export const PHONE_PLACEHOLDER = '+63 9XX XXX XXXX';
export const PHONE_COUNTRY_CODE = '+63';

export const formatCurrency = (amount: number): string =>
  `${CURRENCY_SYMBOL}${amount.toFixed(2)}`;
