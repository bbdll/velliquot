import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { convert, interpret } from '../js/convert.js';
import { getUnit } from '../js/units.js';
import { DEFAULT_RATES } from '../js/units.js';

function near(actual, expected, eps = 1e-9) {
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(
    Math.abs(actual - expected) <= eps * scale,
    `expected ${expected}, got ${actual}`,
  );
}

describe('fuel economy', () => {
  it('inverts L/100 km and km/L', () => {
    const l100 = getUnit('L/100km', 'fuel');
    const kml = getUnit('km/L', 'fuel');
    near(convert(8, l100, kml), 12.5);
    near(convert(12.5, kml, l100), 8);
  });

  it('handles zero without throwing', () => {
    const result = interpret('0 km/L');
    assert.equal(result.ok, true);
    const inv = result.results.find((row) => row.unit.symbol === 'L/100 km');
    assert.ok(inv.value === Infinity || inv.value === null || !Number.isFinite(inv.value) || inv.display === '—');
  });

  it('converts mpg US and mpg UK from km/L using the given factors', () => {
    const kml = getUnit('km/L', 'fuel');
    const mpg = getUnit('mpg', 'fuel');
    const mpgUk = getUnit('mpg UK', 'fuel');
    near(convert(1, kml, mpg), 3.785411784 / 1.609344);
    near(convert(1, kml, mpgUk), 4.54609 / 1.609344);
  });
});

describe('currency', () => {
  it('converts with manual rates: amount / source * target', () => {
    const rates = {
      base: 'USD',
      rates: { USD: 1, EUR: 0.5, GBP: 2 },
    };
    const result = interpret('10 EUR', { rates });
    assert.equal(result.ok, true);
    const usd = result.results.find((row) => row.unit.symbol === 'USD');
    const gbp = result.results.find((row) => row.unit.symbol === 'GBP');
    near(usd.value, 20);
    near(gbp.value, 40);
  });

  it('ships a labeled default example table with USD = 1', () => {
    assert.equal(DEFAULT_RATES.rates.USD, 1);
    assert.ok(DEFAULT_RATES.example);
  });
});
