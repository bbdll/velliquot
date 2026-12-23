import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { convert, interpret } from '../js/convert.js';
import { getUnit } from '../js/units.js';

function near(actual, expected, eps = 1e-9) {
  assert.equal(typeof actual, 'number');
  assert.ok(Number.isFinite(actual), `expected finite, got ${actual}`);
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(
    Math.abs(actual - expected) <= eps * scale,
    `expected ${expected}, got ${actual}`,
  );
}

function conv(value, from, to, category) {
  const a = getUnit(from, category);
  const b = getUnit(to, category);
  assert.ok(a, `missing unit ${from}`);
  assert.ok(b, `missing unit ${to}`);
  return convert(value, a, b);
}

describe('accuracy', () => {
  it('converts 1 in to 2.54 cm', () => {
    near(conv(1, 'in', 'cm', 'length'), 2.54);
  });

  it('converts 1 mile to 1.609344 km', () => {
    near(conv(1, 'mi', 'km', 'length'), 1.609344);
  });

  it('converts 1 lb to 0.45359237 kg', () => {
    near(conv(1, 'lb', 'kg', 'mass'), 0.45359237);
  });

  it('converts 100 C to 212 F and 373.15 K', () => {
    near(conv(100, 'C', 'F', 'temperature'), 212);
    near(conv(100, 'C', 'K', 'temperature'), 373.15);
  });

  it('converts -40 C to -40 F', () => {
    near(conv(-40, 'C', 'F', 'temperature'), -40);
  });

  it('converts 0 K to -273.15 C', () => {
    near(conv(0, 'K', 'C', 'temperature'), -273.15);
  });

  it('converts 1 US gal to 3.785411784 L', () => {
    near(conv(1, 'gal', 'L', 'volume'), 3.785411784);
  });

  it('converts 1 imperial gal to 4.54609 L', () => {
    near(conv(1, 'imp gal', 'L', 'volume'), 4.54609);
  });

  it('converts 1 MB to 1000000 bytes and 1 MiB to 1048576 bytes', () => {
    near(conv(1, 'MB', 'B', 'data'), 1e6);
    near(conv(1, 'MiB', 'B', 'data'), 1048576);
  });

  it('converts 1 GiB to 1.073741824 GB', () => {
    near(conv(1, 'GiB', 'GB', 'data'), 1.073741824);
  });

  it('converts 1 acre to 4046.8564224 m²', () => {
    near(conv(1, 'acre', 'm2', 'area'), 4046.8564224);
  });

  it('converts 1 atm to 101325 Pa', () => {
    near(conv(1, 'atm', 'Pa', 'pressure'), 101325);
  });

  it('converts 1 kWh to 3.6e6 J', () => {
    near(conv(1, 'kWh', 'J', 'energy'), 3.6e6);
  });

  it('converts 1 rad to 57.29577951308232 degrees', () => {
    near(conv(1, 'rad', 'deg', 'angle'), 57.29577951308232, 1e-12);
  });

  it('converts 30 mpg (US) to about 7.8405 L/100 km', () => {
    near(conv(30, 'mpg', 'L/100km', 'fuel'), 7.8405, 1e-4);
  });

  it('converts 10 L/100 km to 10 km/L', () => {
    near(conv(10, 'L/100km', 'km/L', 'fuel'), 10);
  });

  it('converts 1 hp to about 745.6999 W', () => {
    near(conv(1, 'hp', 'W', 'power'), 745.6999, 1e-6);
  });

  it('converts 1 knot to 1.852 km/h', () => {
    near(conv(1, 'kn', 'km/h', 'speed'), 1.852);
  });

  it('round-trips length, mass, volume and data', () => {
    const pairs = [
      [12.5, 'ft', 'm', 'length'],
      [3, 'lb', 'oz', 'mass'],
      [2, 'cup', 'ml', 'volume'],
      [8, 'GiB', 'MB', 'data'],
      [90, 'deg', 'rad', 'angle'],
    ];
    for (const [value, from, to, category] of pairs) {
      const there = conv(value, from, to, category);
      const back = conv(there, to, from, category);
      near(back, value, 1e-10);
    }
  });

  it('round-trips temperature including Rankine', () => {
    near(conv(conv(20, 'C', 'R', 'temperature'), 'R', 'C', 'temperature'), 20);
    near(conv(491.67, 'R', 'F', 'temperature'), 32);
  });

  it('reads interpret values for 1 in as 2.54 cm', () => {
    const result = interpret('1 in');
    assert.equal(result.ok, true);
    const cm = result.results.find((row) => row.unit.symbol === 'cm');
    near(cm.value, 2.54);
  });
});
