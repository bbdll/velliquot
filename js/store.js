import { DEFAULT_RATES } from './units.js';

const KEY = 'velliquot.v1';

export function defaultState() {
  return {
    history: [],
    pins: [],
    favorites: [],
    customUnits: [],
    rates: {
      base: DEFAULT_RATES.base,
      example: true,
      rates: { ...DEFAULT_RATES.rates },
    },
    precision: { mode: 'auto', decimals: 2, sig: 4 },
    category: 'length',
  };
}

function sanitize(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    history: Array.isArray(raw.history) ? raw.history.slice(0, 50) : [],
    pins: Array.isArray(raw.pins) ? raw.pins : [],
    favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
    customUnits: Array.isArray(raw.customUnits) ? raw.customUnits : [],
    rates:
      raw.rates && raw.rates.rates && typeof raw.rates.rates === 'object'
        ? {
            base: raw.rates.base || 'USD',
            example: Boolean(raw.rates.example),
            rates: { USD: 1, ...raw.rates.rates },
          }
        : base.rates,
    precision:
      raw.precision && typeof raw.precision === 'object'
        ? {
            mode: raw.precision.mode || 'auto',
            decimals: Number.isFinite(raw.precision.decimals) ? raw.precision.decimals : 2,
            sig: Number.isFinite(raw.precision.sig) ? raw.precision.sig : 4,
          }
        : base.precision,
    category: typeof raw.category === 'string' ? raw.category : 'length',
  };
}

export function createStore(storage) {
  let memory = defaultState();
  let memoryOnly = false;

  function read() {
    if (!storage) {
      memoryOnly = true;
      return memory;
    }
    try {
      const raw = storage.getItem(KEY);
      if (raw == null) return sanitize(memory);
      try {
        memory = sanitize(JSON.parse(raw));
        return memory;
      } catch {
        memory = defaultState();
        return memory;
      }
    } catch {
      memoryOnly = true;
      return memory;
    }
  }

  function write(state) {
    memory = sanitize(state);
    if (!storage) {
      memoryOnly = true;
      return memory;
    }
    try {
      storage.setItem(KEY, JSON.stringify(memory));
    } catch {
      memoryOnly = true;
    }
    return memory;
  }

  const api = {
    get memoryOnly() {
      return memoryOnly;
    },
    load() {
      return read();
    },
    save(state) {
      return write({ ...read(), ...state });
    },
    addHistory(entry) {
      const state = read();
      const expression = String(entry.expression || '').trim();
      if (!expression) return state;
      const next = [
        { expression, category: entry.category },
        ...state.history.filter((item) => item.expression !== expression),
      ].slice(0, 50);
      return write({ ...state, history: next });
    },
  };

  return api;
}
