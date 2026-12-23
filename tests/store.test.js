import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/store.js';

function fakeStorage(seed = {}) {
  const data = { ...seed };
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key, value) {
      data[key] = String(value);
    },
    removeItem(key) {
      delete data[key];
    },
    data,
  };
}

describe('persistence', () => {
  it('saves and loads history, pins, favorites, custom units and rates', () => {
    const storage = fakeStorage();
    const store = createStore(storage);
    store.save({
      history: [{ expression: '5 ft 11 in', category: 'length' }],
      pins: [{ expression: '5 ft 11 in', value: '180.34', symbol: 'cm' }],
      favorites: [{ category: 'length', id: 'cm' }],
      customUnits: [{ name: 'Pace', symbol: 'pc', category: 'length', factor: 0.75, baseId: 'm' }],
      rates: { base: 'USD', rates: { USD: 1, EUR: 0.92 }, example: false },
      precision: { mode: 'decimals', decimals: 2, sig: 4 },
      category: 'mass',
    });

    const loaded = createStore(storage).load();
    assert.equal(loaded.history[0].expression, '5 ft 11 in');
    assert.equal(loaded.pins[0].symbol, 'cm');
    assert.equal(loaded.favorites[0].id, 'cm');
    assert.equal(loaded.customUnits[0].symbol, 'pc');
    assert.equal(loaded.rates.rates.EUR, 0.92);
    assert.equal(loaded.precision.mode, 'decimals');
    assert.equal(loaded.category, 'mass');
  });

  it('falls back safely when JSON is corrupt', () => {
    const storage = fakeStorage({ 'velliquot.v1': '{not json' });
    const loaded = createStore(storage).load();
    assert.deepEqual(loaded.history, []);
    assert.deepEqual(loaded.pins, []);
    assert.deepEqual(loaded.favorites, []);
    assert.deepEqual(loaded.customUnits, []);
    assert.equal(loaded.rates.rates.USD, 1);
  });

  it('keeps working in memory if storage throws', () => {
    const storage = {
      getItem() {
        throw new Error('blocked');
      },
      setItem() {
        throw new Error('blocked');
      },
    };
    const store = createStore(storage);
    const loaded = store.load();
    assert.equal(store.memoryOnly, true);
    store.save({ ...loaded, category: 'time' });
    assert.equal(store.load().category, 'time');
  });

  it('caps history at 50 distinct expressions, newest first', () => {
    const store = createStore(fakeStorage());
    for (let i = 0; i < 55; i += 1) {
      store.addHistory({ expression: `${i} m`, category: 'length' });
    }
    store.addHistory({ expression: '10 m', category: 'length' });
    const history = store.load().history;
    assert.equal(history.length, 50);
    assert.equal(history[0].expression, '10 m');
  });
});
