import assert from 'node:assert/strict';
import test from 'node:test';
import {
  convertMinor,
  DEFAULT_FX_RATES,
  formatMoneyMinor,
  fromMinorUnits,
  toMinorUnits,
} from './money.ts';

test('INR formatting uses lakh/crore grouping via Intl.NumberFormat', () => {
  const minor = toMinorUnits(123456, 'INR'); // 12345600 paise
  const formatted = formatMoneyMinor(minor, 'INR', 'en-IN');
  assert.equal(formatted, '₹1,23,456.00');
});

test('USD to INR conversion rounds cleanly in minor units', () => {
  const usdMinor = toMinorUnits(20, 'USD'); // 2000 cents
  const inrMinor = convertMinor(usdMinor, 'USD', 'INR', DEFAULT_FX_RATES);
  // 20 * 84.5 = 1690.00 -> 169000 paise
  assert.equal(inrMinor, 169000);
  assert.equal(formatMoneyMinor(inrMinor, 'INR', 'en-IN'), '₹1,690.00');
});

test('mixed-currency workspace totals convert each item before summing', () => {
  const items = [
    { amountMinor: toMinorUnits(20, 'USD'), currency: 'USD' as const },
    { amountMinor: toMinorUnits(649, 'INR'), currency: 'INR' as const },
  ];
  const totalInrMinor = items.reduce(
    (sum, item) => sum + convertMinor(item.amountMinor, item.currency, 'INR', DEFAULT_FX_RATES),
    0
  );
  // 1690.00 + 649.00 = 2339.00 -> 233900 paise
  assert.equal(totalInrMinor, 233900);
  assert.equal(formatMoneyMinor(totalInrMinor, 'INR', 'en-IN'), '₹2,339.00');
});

test('changing workspace currency converts budget cap accurately', () => {
  const usdCapMinor = toMinorUnits(100, 'USD');
  const inrCapMinor = convertMinor(usdCapMinor, 'USD', 'INR', DEFAULT_FX_RATES);
  assert.equal(fromMinorUnits(inrCapMinor, 'INR'), 8450);
});

test('zero-decimal currency (JPY) formats and converts without fractional digits', () => {
  const jpyMinor = toMinorUnits(1500, 'JPY');
  assert.equal(jpyMinor, 1500);
  const formatted = formatMoneyMinor(jpyMinor, 'JPY', 'ja-JP');
  assert.match(formatted, /1,500/);
  assert.ok(!formatted.includes('.00'));
});
