import type { CurrencyCode } from '../types/subpulse';

export interface FxRatesTable {
  asOf: string;
  base: 'USD';
  rates: Record<CurrencyCode, number>;
}

export const DEFAULT_FX_RATES: FxRatesTable = {
  asOf: '2026-12-05',
  base: 'USD',
  rates: {
    USD: 1,
    INR: 84.5,
    EUR: 0.92,
    GBP: 0.79,
    CAD: 1.38,
    JPY: 150,
  },
};

export function getMinorUnitDigits(currency: CurrencyCode): number {
  return currency === 'JPY' ? 0 : 2;
}

export function toMinorUnits(amountMajor: number, currency: CurrencyCode): number {
  const factor = Math.pow(10, getMinorUnitDigits(currency));
  return Math.round((Number.isFinite(amountMajor) ? amountMajor : 0) * factor);
}

export function fromMinorUnits(amountMinor: number, currency: CurrencyCode): number {
  const factor = Math.pow(10, getMinorUnitDigits(currency));
  return amountMinor / factor;
}

export function defaultLocaleForCurrency(currency: CurrencyCode): string {
  switch (currency) {
    case 'INR':
      return 'en-IN';
    case 'GBP':
      return 'en-GB';
    case 'EUR':
      return 'en-IE';
    case 'CAD':
      return 'en-CA';
    case 'JPY':
      return 'ja-JP';
    default:
      return 'en-US';
  }
}

export function formatMoneyMinor(
  amountMinor: number,
  currency: CurrencyCode = 'USD',
  locale?: string
): string {
  const digits = getMinorUnitDigits(currency);
  const major = fromMinorUnits(amountMinor, currency);
  const resolvedLocale = locale || defaultLocaleForCurrency(currency);
  return new Intl.NumberFormat(resolvedLocale, {
    style: 'currency',
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(major);
}

export function convertMinor(
  amountMinor: number,
  from: CurrencyCode,
  to: CurrencyCode,
  ratesTable: FxRatesTable = DEFAULT_FX_RATES
): number {
  if (from === to) return amountMinor;
  const fromRate = ratesTable.rates[from] || 1;
  const toRate = ratesTable.rates[to] || 1;
  const fromMajor = fromMinorUnits(amountMinor, from);
  const inUsd = fromMajor / fromRate;
  const targetMajor = inUsd * toRate;
  return toMinorUnits(targetMajor, to);
}
