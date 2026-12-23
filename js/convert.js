import { CATEGORY_LABELS, unitsIn, DEFAULT_RATES } from './units.js';
import { parse, convertLinear, toBase, fromBase } from './parser.js';
import { formatNumber } from './format.js';

export function convert(value, from, to, extras = {}) {
  const result = convertLinear(value, from, to, extras);
  if (result.error) throw new Error(result.error);
  return result.amount;
}

function extrasOf(options = {}) {
  return {
    customUnits: options.customUnits || [],
    rates: options.rates || DEFAULT_RATES,
  };
}

function readingStatus(parsed, extras) {
  const unit = parsed.compound && parsed.lastUnit ? parsed.lastUnit : parsed.value.unit;
  const amount = parsed.compound && parsed.lastUnit
    ? fromBase(toBase(parsed.value.amount, parsed.value.unit, extras), parsed.lastUnit, extras)
    : parsed.value.amount;
  const shown = formatNumber(amount, { mode: 'auto' });
  const label = CATEGORY_LABELS[unit.category];
  let status = `${shown} ${unit.symbol} · ${label}`;
  if (unit.id === 'cup' || unit.id === 'cook-cup' || unit.name === 'US cup') {
    status = `${shown} US cup · ${label}`;
  }
  return status;
}

export function interpret(input, options = {}) {
  const text = String(input ?? '').trim();
  const extras = extrasOf(options);
  const precision = options.precision || { mode: 'auto' };
  const current = options.category || null;

  if (!text) {
    return {
      ok: false,
      empty: true,
      status: 'Choose an example or type a number and unit.',
      results: [],
    };
  }

  const parsed = parse(text, extras, current);
  if (parsed.empty) {
    return { ok: false, empty: true, status: 'Choose an example or type a number and unit.', results: [] };
  }

  if (parsed.ratio) {
    const { from, to } = parsed.ratio;
    const value = convert(1, from, to, extras);
    const formatted = formatNumber(value, precision);
    return {
      ok: true,
      kind: 'ratio',
      category: from.category,
      ratio: { from, to, value, text: `1 ${from.symbol} = ${formatted} ${to.symbol}` },
      status: `1 ${from.symbol} = ${formatted} ${to.symbol}`,
      sourceUnit: from,
      sourceValue: 1,
      results: unitsIn(from.category, extras).map((unit) => ({
        unit,
        value: convert(1, from, unit, extras),
      })),
    };
  }

  if (!parsed.ok) {
    return {
      ok: false,
      incomplete: Boolean(parsed.incomplete),
      error: parsed.error,
      status: parsed.status || parsed.error,
      token: parsed.token,
      ambiguous: parsed.ambiguous || null,
      results: [],
    };
  }

  const sourceUnit = parsed.value.unit;
  const category = sourceUnit.category;
  if (parsed.target && parsed.target.category !== category) {
    const label = CATEGORY_LABELS[category].toLowerCase();
    return {
      ok: false,
      error: `Target must be a ${label} unit`,
      status: `Target must be a ${label} unit`,
      results: [],
    };
  }

  const units = unitsIn(category, extras);
  const results = units.map((unit) => ({
    unit,
    value: convert(parsed.value.amount, sourceUnit, unit, extras),
  }));

  let status = readingStatus(parsed, extras);
  if (parsed.pendingTarget) status = 'Enter a target unit';

  return {
    ok: true,
    kind: 'quantity',
    category,
    sourceUnit,
    sourceValue: parsed.value.amount,
    target: parsed.target || null,
    pendingTarget: Boolean(parsed.pendingTarget),
    status,
    results,
    compound: parsed.compound,
  };
}

export { toBase, fromBase };
