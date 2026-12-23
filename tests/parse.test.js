import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { interpret } from '../js/convert.js';
import { tokenize } from '../js/parser.js';

function near(actual, expected, eps = 1e-9) {
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(
    Math.abs(actual - expected) <= eps * scale,
    `expected ${expected}, got ${actual}`,
  );
}

function valueIn(result, symbol) {
  const row = result.results.find((item) => item.unit.symbol === symbol);
  assert.ok(row, `missing ${symbol}`);
  return row.value;
}

describe('parsing', () => {
  it('imports parser and convert in Node without DOM', async () => {
    const parser = await import('../js/parser.js');
    const units = await import('../js/units.js');
    const convert = await import('../js/convert.js');
    const format = await import('../js/format.js');
    assert.equal(typeof parser.tokenize, 'function');
    assert.equal(typeof units.getUnit, 'function');
    assert.equal(typeof convert.interpret, 'function');
    assert.equal(typeof format.formatNumber, 'function');
  });

  it('parses 5 ft 11 in as 71 in', () => {
    const result = interpret('5 ft 11 in');
    assert.equal(result.ok, true);
    assert.equal(result.category, 'length');
    near(valueIn(result, 'in'), 71);
    assert.match(result.status, /71 in/);
  });

  it('parses 3 1/2 cups as US cups', () => {
    const result = interpret('3 1/2 cups');
    assert.equal(result.ok, true);
    near(result.sourceValue, 3.5);
    assert.match(result.status, /US cup/i);
  });

  it('parses 72 F', () => {
    const result = interpret('72 F');
    assert.equal(result.ok, true);
    assert.equal(result.category, 'temperature');
    near(valueIn(result, '°C'), (72 - 32) * 5 / 9);
  });

  it('parses 2.5e3 m', () => {
    const result = interpret('2.5e3 m');
    assert.equal(result.ok, true);
    near(result.sourceValue, 2500);
    near(valueIn(result, 'km'), 2.5);
  });

  it('parses 12*3.5 cm with trailing unit on the product', () => {
    const result = interpret('12*3.5 cm');
    assert.equal(result.ok, true);
    near(result.sourceValue, 42);
    near(valueIn(result, 'mm'), 420);
  });

  it('parses parentheses and precedence', () => {
    const result = interpret('(2+3)*4 km');
    assert.equal(result.ok, true);
    near(result.sourceValue, 20);
    const mixed = interpret('2+3*4 km');
    near(mixed.sourceValue, 14);
  });

  it('parses unicode fractions and mixed hyphen form', () => {
    near(interpret('¾ cups').sourceValue, 0.75);
    near(interpret('1-1/2 cups').sourceValue, 1.5);
    near(interpret('½ tsp').sourceValue, 0.5);
  });

  it('parses thousands separators', () => {
    const result = interpret('1,000 m');
    assert.equal(result.ok, true);
    near(result.sourceValue, 1000);
    near(valueIn(result, 'km'), 1);
  });

  it('accepts to/in/as targets and keeps other results', () => {
    for (const word of ['to', 'in', 'as']) {
      const result = interpret(`5 ft 11 in ${word} cm`);
      assert.equal(result.ok, true, word);
      assert.equal(result.target.symbol, 'cm');
      near(valueIn(result, 'cm'), 180.34);
      assert.ok(result.results.length > 2);
    }
  });

  it('shows a ratio for two unit names with no number', () => {
    const result = interpret('km m');
    assert.equal(result.ok, true);
    assert.equal(result.kind, 'ratio');
    near(result.ratio.value, 1000);
    assert.match(result.ratio.text, /1 km = 1000 m/);
  });

  it('sums compound 5 hours 30 minutes', () => {
    const result = interpret('5 hours 30 minutes');
    assert.equal(result.ok, true);
    near(valueIn(result, 'min'), 330);
    near(result.sourceValue, 5.5);
  });

  it('sums pounds and ounces, stones and pounds, yards feet inches', () => {
    near(interpret('2 lb 8 oz').results.find((r) => r.unit.symbol === 'oz').value, 40);
    near(interpret('1 st 2 lb').results.find((r) => r.unit.symbol === 'lb').value, 16);
    near(interpret('1 yd 2 ft 3 in').results.find((r) => r.unit.symbol === 'in').value, 63);
  });

  it('adds mixed units in the same category using the first unit', () => {
    const result = interpret('1.5 km + 300 m');
    assert.equal(result.ok, true);
    near(result.sourceValue, 1.8);
    assert.equal(result.sourceUnit.symbol, 'km');
  });

  it('keeps the unit when multiplying or dividing by a plain number', () => {
    near(interpret('10 ft * 3').sourceValue, 30);
    near(interpret('10 ft / 2').sourceValue, 5);
  });

  it('rejects unknown units, mixed categories, divide by zero, and temperature compounds', () => {
    const unknown = interpret('5 xyz');
    assert.equal(unknown.ok, false);
    assert.match(unknown.error, /Unknown unit ‘xyz’/);

    const mixed = interpret('5 ft + 2 kg');
    assert.equal(mixed.ok, false);
    assert.match(mixed.error, /Use units from one category/);

    const zero = interpret('10 m / 0');
    assert.equal(zero.ok, false);
    assert.match(zero.error, /Cannot divide by zero/);

    const temp = interpret('5 F 3 C');
    assert.equal(temp.ok, false);
    assert.ok(temp.error);
  });

  it('reports incomplete input', () => {
    assert.match(interpret('12').error || interpret('12').status, /Add a unit/);
    assert.match(interpret('5 ft +').status, /Finish the calculation/);
    const pending = interpret('5 ft 11 in to');
    assert.equal(pending.ok, true);
    assert.match(pending.status, /Enter a target unit/);
    near(pending.results.find((r) => r.unit.symbol === 'in').value, 71);
  });

  it('uses temperature offsets rather than scale factors', () => {
    near(interpret('0 C').results.find((r) => r.unit.symbol === 'K').value, 273.15);
    near(interpret('32 F').results.find((r) => r.unit.symbol === '°C').value, 0);
  });

  it('matches longest unit names and attached symbols', () => {
    const nmi = interpret('1 nautical mile');
    assert.equal(nmi.ok, true);
    near(nmi.results.find((r) => r.unit.symbol === 'm').value, 1852);
    near(interpret('10ft').sourceValue, 10);
  });

  it('distinguishes MB and Mb and treats KB as kB', () => {
    near(interpret('1 MB').results.find((r) => r.unit.symbol === 'B').value, 1e6);
    near(interpret('1 Mb').results.find((r) => r.unit.symbol === 'bit').value, 1e6);
    near(interpret('1 KB').results.find((r) => r.unit.symbol === 'B').value, 1000);
  });

  it('tokenizes without eval', () => {
    const tokens = tokenize('2.5e3 m');
    assert.ok(tokens.length >= 2);
    assert.equal(tokens[0].type, 'number');
  });
});
