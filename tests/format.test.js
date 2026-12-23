import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatNumber, copyText } from '../js/format.js';

describe('formatting', () => {
  it('auto uses up to 10 significant figures', () => {
    assert.equal(formatNumber(180.34, { mode: 'auto' }), '180.34');
    assert.equal(formatNumber(1 / 3, { mode: 'auto' }), '0.3333333333');
    assert.equal(formatNumber(2.54, { mode: 'auto' }), '2.54');
  });

  it('auto uses scientific notation below 1e-6 and at 1e10+', () => {
    const small = formatNumber(1e-7, { mode: 'auto' });
    assert.match(small, /e/i);
    const large = formatNumber(1e10, { mode: 'auto' });
    assert.match(large, /e/i);
    const mid = formatNumber(1e-6, { mode: 'auto' });
    assert.equal(mid.includes('e') || mid.includes('E'), false);
    const belowLarge = formatNumber(9999999999, { mode: 'auto' });
    assert.equal(/e/i.test(belowLarge), false);
  });

  it('keeps requested decimal places including trailing zeros', () => {
    assert.equal(formatNumber(2.5, { mode: 'decimals', decimals: 2 }), '2.50');
    assert.equal(formatNumber(2.5, { mode: 'decimals', decimals: 0 }), '3');
    assert.equal(formatNumber(1.23456, { mode: 'decimals', decimals: 3 }), '1.235');
  });

  it('formats significant figures from 1 to 12', () => {
    assert.equal(formatNumber(180.34, { mode: 'sig', sig: 4 }), '180.3');
    assert.equal(formatNumber(0.0012345, { mode: 'sig', sig: 3 }), '0.00123');
  });

  it('normalizes negative zero', () => {
    assert.equal(formatNumber(-0, { mode: 'auto' }), '0');
    assert.equal(formatNumber(-0.0000000001, { mode: 'decimals', decimals: 2 }), '0.00');
  });

  it('copies the displayed number without grouping, a space, and the symbol', () => {
    assert.equal(copyText(180.34, 'cm', { mode: 'decimals', decimals: 2 }), '180.34 cm');
    assert.equal(copyText(1000, 'm', { mode: 'auto' }), '1000 m');
  });
});
