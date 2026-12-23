import { allUnits, matchUnitAt, CATEGORY_LABELS } from './units.js';

const FRACTIONS = {
  '½': 0.5,
  '⅓': 1 / 3,
  '⅔': 2 / 3,
  '¼': 0.25,
  '¾': 0.75,
  '⅕': 0.2,
  '⅖': 0.4,
  '⅗': 0.6,
  '⅘': 0.8,
  '⅙': 1 / 6,
  '⅚': 5 / 6,
  '⅛': 0.125,
  '⅜': 0.375,
  '⅝': 0.625,
  '⅞': 0.875,
};

const CONNECTORS = new Set(['to', 'in', 'as']);

export function normalizeInput(text) {
  return String(text ?? '')
    .replace(/[−–—]/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/\u00a0/g, ' ');
}

function isDigit(ch) {
  return ch >= '0' && ch <= '9';
}

function skipSpaces(text, i) {
  while (i < text.length && (text[i] === ' ' || text[i] === '\t')) i += 1;
  return i;
}

function readNumber(text, start) {
  let i = start;
  let raw = '';
  if (FRACTIONS[text[i]]) {
    return { value: FRACTIONS[text[i]], end: i + 1, raw: text[i] };
  }

  if (text[i] === '+' || text[i] === '-') return null;

  const intStart = i;
  while (i < text.length && (isDigit(text[i]) || (text[i] === ',' && isDigit(text[i + 1])))) i += 1;
  if (text[i] === '.' && isDigit(text[i + 1])) {
    i += 1;
    while (i < text.length && isDigit(text[i])) i += 1;
  } else if (i === intStart && text[i] === '.' && isDigit(text[i + 1])) {
    i += 1;
    while (i < text.length && isDigit(text[i])) i += 1;
  }

  if (i === intStart) {
    if (text[i] === '.' && isDigit(text[i + 1])) {
      i += 1;
      while (i < text.length && isDigit(text[i])) i += 1;
    } else {
      return null;
    }
  }

  if ((text[i] === 'e' || text[i] === 'E') && (isDigit(text[i + 1]) || ((text[i + 1] === '+' || text[i + 1] === '-') && isDigit(text[i + 2])))) {
    i += 1;
    if (text[i] === '+' || text[i] === '-') i += 1;
    while (i < text.length && isDigit(text[i])) i += 1;
  }

  raw = text.slice(start, i);
  let value = Number(raw.replace(/,/g, ''));

  const after = skipSpaces(text, i);
  if (after > i) {
    const frac = readBareFraction(text, after);
    if (frac && Number.isInteger(value)) {
      value += Math.sign(value || 1) * frac.value;
      i = frac.end;
      raw = text.slice(start, i);
    } else if (FRACTIONS[text[after]]) {
      value += Math.sign(value || 1) * FRACTIONS[text[after]];
      i = after + 1;
      raw = text.slice(start, i);
    }
  } else if (text[i] === '-' && Number.isInteger(value)) {
    const frac = readBareFraction(text, i + 1);
    if (frac) {
      value += Math.sign(value || 1) * frac.value;
      i = frac.end;
      raw = text.slice(start, i);
    }
  }

  if (!Number.isFinite(value)) return { error: 'Number out of range', end: i, raw };
  return { value, end: i, raw };
}

function readBareFraction(text, start) {
  let i = start;
  if (!isDigit(text[i])) return null;
  while (i < text.length && isDigit(text[i])) i += 1;
  if (text[i] !== '/') return null;
  const mid = i + 1;
  if (!isDigit(text[mid])) return null;
  i = mid;
  while (i < text.length && isDigit(text[i])) i += 1;
  const num = Number(text.slice(start, mid - 1));
  const den = Number(text.slice(mid, i));
  if (den === 0) return { error: 'Cannot divide by zero', end: i };
  return { value: num / den, end: i };
}

function readWord(text, start) {
  let i = start;
  if (text[i] === '°') i += 1;
  if (!/[A-Za-zµμ]/.test(text[i]) && text[i] !== '°' && text[i] !== '′' && text[i] !== '″' && text[i] !== '"' && text[i] !== "'") {
    return null;
  }
  const from = start;
  while (i < text.length && /[A-Za-z0-9µμ²³°′″/'".·\-]/.test(text[i])) i += 1;
  return { raw: text.slice(from, i), end: i };
}

export function tokenize(input, extras = {}, category = null) {
  const text = normalizeInput(input);
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    if (text[i] === ' ' || text[i] === '\t') {
      i += 1;
      continue;
    }
    const start = i;
    const ch = text[i];

    if (ch === '(' || ch === ')') {
      tokens.push({ type: ch === '(' ? 'lparen' : 'rparen', raw: ch, start, end: i + 1 });
      i += 1;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ type: 'op', value: ch, raw: ch, start, end: i + 1 });
      i += 1;
      continue;
    }

    const number = readNumber(text, i);
    if (number) {
      if (number.error) {
        tokens.push({ type: 'error', error: number.error, raw: number.raw, start, end: number.end });
        return tokens;
      }
      tokens.push({ type: 'number', value: number.value, raw: text.slice(start, number.end), start, end: number.end });
      i = number.end;
      continue;
    }

    const unitMatch = matchUnitAt(text, i, extras, category);
    if (unitMatch && !unitMatch.ambiguous) {
      tokens.push({
        type: 'unit',
        unit: unitMatch.unit,
        raw: text.slice(i, i + unitMatch.length),
        start: i,
        end: i + unitMatch.length,
      });
      i += unitMatch.length;
      continue;
    }

    const word = readWord(text, i);
    if (word) {
      const lower = word.raw.toLowerCase();
      if (CONNECTORS.has(lower)) {
        tokens.push({ type: 'connector', value: lower, raw: word.raw, start, end: word.end });
        i = word.end;
        continue;
      }
      if (unitMatch?.ambiguous) {
        tokens.push({
          type: 'ambiguous',
          raw: word.raw,
          units: unitMatch.ambiguous,
          start,
          end: i + unitMatch.length,
        });
        i += unitMatch.length;
        continue;
      }
      tokens.push({ type: 'unknown', raw: word.raw, start, end: word.end });
      i = word.end;
      continue;
    }

    tokens.push({ type: 'unknown', raw: ch, start, end: i + 1 });
    i += 1;
  }
  return tokens;
}

function fail(error, token, extra = {}) {
  return {
    ok: false,
    error,
    token: token ? { start: token.start, end: token.end, raw: token.raw } : null,
    ...extra,
  };
}

class Parser {
  constructor(tokens, extras, category) {
    this.tokens = tokens;
    this.i = 0;
    this.extras = extras;
    this.category = category;
    this.unitsSeen = [];
    this.lastUnit = null;
    this.compound = false;
  }

  peek(offset = 0) {
    return this.tokens[this.i + offset] || null;
  }

  eat() {
    const token = this.peek();
    this.i += 1;
    return token;
  }

  parse() {
    if (!this.tokens.length) return { ok: true, empty: true };

    const unitOnly = this.tokens.every((token) => token.type === 'unit' || token.type === 'connector');
    if (unitOnly && this.tokens.filter((token) => token.type === 'unit').length >= 2) {
      return this.parseRatio();
    }

    const trailing = this.takeTrailingUnit();
    const expr = this.parseExpr();
    if (!expr.ok) {
      if (trailing) this.tokens.push(trailing);
      return expr;
    }

    let value = expr.value;
    if (trailing) {
      if (value.unit != null) {
        this.tokens.push(trailing);
        return fail('Finish the calculation', trailing);
      }
      value = { amount: value.amount, unit: trailing.unit };
      this.noteUnit(trailing.unit);
    } else if (this.peek()?.type === 'unit' && value.unit == null) {
      const unitTok = this.eat();
      value = { amount: value.amount, unit: unitTok.unit };
      this.noteUnit(unitTok.unit);
    }

    let target = null;
    let pendingTarget = false;
    const connector = this.peekConnector();
    if (connector) {
      this.eatConnector();
      const next = this.peek();
      if (!next) {
        pendingTarget = true;
      } else if (next.type === 'unit') {
        target = this.eat().unit;
      } else if (next.type === 'unknown') {
        return fail(`Unknown unit ‘${next.raw}’`, next);
      } else if (next.type === 'ambiguous') {
        return { ok: false, ambiguous: next.units, error: 'Which unit?', token: { start: next.start, end: next.end, raw: next.raw } };
      } else {
        return fail('Enter a target unit', next);
      }
    }

    if (this.peek()) {
      const leftover = this.peek();
      if (leftover.type === 'unknown') return fail(`Unknown unit ‘${leftover.raw}’`, leftover);
      if (leftover.type === 'ambiguous') {
        return { ok: false, ambiguous: leftover.units, error: 'Which unit?', token: { start: leftover.start, end: leftover.end, raw: leftover.raw } };
      }
      if (leftover.type === 'error') return fail(leftover.error, leftover);
      return fail('Finish the calculation', leftover);
    }

    if (value.unit == null) {
      return { ok: false, incomplete: true, error: 'Add a unit', status: 'Add a unit' };
    }

    return {
      ok: true,
      value,
      target,
      pendingTarget,
      unitsSeen: this.unitsSeen,
      lastUnit: this.lastUnit,
      compound: this.compound,
    };
  }

  takeTrailingUnit() {
    const last = this.tokens[this.tokens.length - 1];
    if (!last || last.type !== 'unit') return null;
    const before = this.tokens.slice(0, -1);
    if (!before.length) return null;
    if (before.some((token) => token.type === 'unit' || token.type === 'ambiguous')) return null;
    if (before.some((token) => token.type === 'connector')) return null;
    this.tokens = before;
    return last;
  }

  peekConnector() {
    const token = this.peek();
    if (!token) return null;
    if (token.type === 'connector') return token;
    if (token.type === 'unit' && token.raw.toLowerCase() === 'in') {
      const next = this.peek(1);
      if (!next || next.type === 'unit' || next.type === 'unknown' || next.type === 'ambiguous') return token;
    }
    return null;
  }

  eatConnector() {
    return this.eat();
  }

  parseRatio() {
    const units = [];
    while (this.peek()) {
      const token = this.eat();
      if (token.type === 'connector') continue;
      units.push(token.unit);
    }
    if (units.length < 2) return fail('Add a unit', this.tokens[0]);
    if (units[0].category !== units[1].category) {
      return fail('Use units from one category', this.tokens[1]);
    }
    return { ok: true, ratio: { from: units[0], to: units[1] } };
  }

  parseExpr() {
    let left = this.parseTerm();
    if (!left.ok) return left;
    while (this.peek()?.type === 'op' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.eat();
      const right = this.parseTerm();
      if (!right.ok) return right;
      left = this.combine(left.value, right.value, op.value, op);
      if (!left.ok) return left;
    }
    if (this.peek()?.type === 'op') {
      return { ok: false, incomplete: true, error: 'Finish the calculation', status: 'Finish the calculation', token: this.peek() };
    }
    return left;
  }

  parseTerm() {
    let left = this.parseUnary();
    if (!left.ok) return left;
    while (this.peek()?.type === 'op' && (this.peek().value === '*' || this.peek().value === '/')) {
      const op = this.eat();
      if (!this.peek() || this.peek().type === 'rparen' || this.peek().type === 'op' || this.peek().type === 'connector') {
        return { ok: false, incomplete: true, error: 'Finish the calculation', status: 'Finish the calculation', token: op };
      }
      const right = this.parseUnary();
      if (!right.ok) return right;
      left = this.scale(left.value, right.value, op.value, op);
      if (!left.ok) return left;
    }
    return left;
  }

  parseUnary() {
    if (this.peek()?.type === 'op' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.eat();
      const inner = this.parseUnary();
      if (!inner.ok) return inner;
      if (op.value === '-') inner.value = { ...inner.value, amount: -inner.value.amount };
      return inner;
    }
    return this.parsePrimary();
  }

  parsePrimary() {
    const token = this.peek();
    if (!token) {
      return { ok: false, incomplete: true, error: 'Finish the calculation', status: 'Finish the calculation' };
    }
    if (token.type === 'error') return fail(token.error, token);
    if (token.type === 'unknown') return fail(`Unknown unit ‘${token.raw}’`, token);
    if (token.type === 'ambiguous') {
      return { ok: false, ambiguous: token.units, error: 'Which unit?', token: { start: token.start, end: token.end, raw: token.raw } };
    }
    if (token.type === 'lparen') {
      this.eat();
      const inner = this.parseExpr();
      if (!inner.ok) return inner;
      if (this.peek()?.type !== 'rparen') {
        return { ok: false, incomplete: true, error: 'Finish the calculation', status: 'Finish the calculation', token };
      }
      this.eat();
      if (this.peek()?.type === 'unit' && inner.value.unit == null) {
        const unitTok = this.eat();
        inner.value = { amount: inner.value.amount, unit: unitTok.unit };
        this.noteUnit(unitTok.unit);
      }
      return inner;
    }
    if (token.type === 'number') {
      this.eat();
      let amount = token.value;
      let unit = null;
      if (this.peek()?.type === 'unit') {
        unit = this.eat().unit;
        this.noteUnit(unit);
      } else if (this.peek()?.type === 'unknown' && this.looksLikeUnit(this.peek())) {
        const bad = this.eat();
        return fail(`Unknown unit ‘${bad.raw}’`, bad);
      } else if (this.peek()?.type === 'ambiguous') {
        const amb = this.eat();
        return { ok: false, ambiguous: amb.units, error: 'Which unit?', token: { start: amb.start, end: amb.end, raw: amb.raw } };
      }

      let value = { amount, unit };
      if (unit) {
        while (this.peek()?.type === 'number' && this.tokens[this.i + 1]?.type === 'unit') {
          const n = this.eat();
          const u = this.eat();
          this.noteUnit(u.unit);
          this.compound = true;
          const next = this.combine(value, { amount: n.value, unit: u.unit }, '+', n);
          if (!next.ok) return next;
          value = next.value;
          this.lastUnit = u.unit;
        }
      }
      return { ok: true, value };
    }
    if (token.type === 'unit') {
      return fail('Finish the calculation', token);
    }
    if (token.type === 'connector') {
      return fail('Enter a target unit', token);
    }
    return fail('Finish the calculation', token);
  }

  looksLikeUnit(token) {
    return /[A-Za-zµμ°]/.test(token.raw);
  }

  noteUnit(unit) {
    this.unitsSeen.push(unit);
    this.lastUnit = unit;
    if (!this.category) this.category = unit.category;
  }

  combine(left, right, op, token) {
    if (left.unit && right.unit) {
      if (left.unit.category !== right.unit.category) {
        return fail('Use units from one category', token);
      }
      if (left.unit.category === 'temperature') {
        return fail('Temperatures cannot be added or subtracted', token);
      }
      const rightInLeft = convertAmount(right.amount, right.unit, left.unit, this.extras);
      if (rightInLeft.error) return fail(rightInLeft.error, token);
      const amount = op === '+' ? left.amount + rightInLeft.amount : left.amount - rightInLeft.amount;
      return { ok: true, value: { amount, unit: left.unit } };
    }
    if (!left.unit && !right.unit) {
      const amount = op === '+' ? left.amount + right.amount : left.amount - right.amount;
      return { ok: true, value: { amount, unit: null } };
    }
    return fail('Add a unit', token);
  }

  scale(left, right, op, token) {
    if (op === '/' && right.amount === 0 && !right.unit) {
      return fail('Cannot divide by zero', token);
    }
    if (op === '/' && right.unit && right.amount === 0) {
      return fail('Cannot divide by zero', token);
    }
    if (left.unit && !right.unit) {
      const amount = op === '*' ? left.amount * right.amount : left.amount / right.amount;
      if (!Number.isFinite(amount)) return fail('Number out of range', token);
      return { ok: true, value: { amount, unit: left.unit } };
    }
    if (!left.unit && right.unit && op === '*') {
      const amount = left.amount * right.amount;
      return { ok: true, value: { amount, unit: right.unit } };
    }
    if (!left.unit && !right.unit) {
      if (op === '/' && right.amount === 0) return fail('Cannot divide by zero', token);
      const amount = op === '*' ? left.amount * right.amount : left.amount / right.amount;
      if (!Number.isFinite(amount)) return fail('Number out of range', token);
      return { ok: true, value: { amount, unit: null } };
    }
    return fail('Use units from one category', token);
  }
}

function convertAmount(amount, from, to, extras) {
  // Lazy import cycle avoided: convert.js imports parser. Duplicate thin conversion here.
  return convertLinear(amount, from, to, extras);
}

function toCelsius(value, unit) {
  if (unit.affine === 'C') return value;
  if (unit.affine === 'F') return ((value - 32) * 5) / 9;
  if (unit.affine === 'K') return value - 273.15;
  if (unit.affine === 'R') return ((value - 491.67) * 5) / 9;
  return value;
}

function fromCelsius(value, unit) {
  if (unit.affine === 'C') return value;
  if (unit.affine === 'F') return (value * 9) / 5 + 32;
  if (unit.affine === 'K') return value + 273.15;
  if (unit.affine === 'R') return (value * 9) / 5 + 491.67;
  return value;
}

function toFuelBase(value, unit) {
  if (unit.inverse) {
    if (value === 0) return Infinity;
    return 100 / value;
  }
  if (unit.fuel === 'mpgUS') return (value * 1.609344) / 3.785411784;
  if (unit.fuel === 'mpgUK') return (value * 1.609344) / 4.54609;
  if (unit.fuel === 'mipl') return value * 1.609344;
  return value;
}

function fromFuelBase(value, unit) {
  if (unit.inverse) {
    if (value === 0) return Infinity;
    return 100 / value;
  }
  if (unit.fuel === 'mpgUS') return (value * 3.785411784) / 1.609344;
  if (unit.fuel === 'mpgUK') return (value * 4.54609) / 1.609344;
  if (unit.fuel === 'mipl') return value / 1.609344;
  return value;
}

export function toBase(amount, unit, extras = {}) {
  if (!unit) return amount;
  if (unit.category === 'temperature') return toCelsius(amount, unit);
  if (unit.category === 'fuel') return toFuelBase(amount, unit);
  if (unit.category === 'currency') {
    const rates = extras.rates?.rates || extras.rates || {};
    const rate = unit.rate ?? rates[unit.symbol] ?? 1;
    if (!rate) return NaN;
    return amount / rate;
  }
  return amount * unit.factor;
}

export function fromBase(amount, unit, extras = {}) {
  if (!unit) return amount;
  if (unit.category === 'temperature') return fromCelsius(amount, unit);
  if (unit.category === 'fuel') return fromFuelBase(amount, unit);
  if (unit.category === 'currency') {
    const rates = extras.rates?.rates || extras.rates || {};
    const rate = unit.rate ?? rates[unit.symbol] ?? 1;
    return amount * rate;
  }
  return amount / unit.factor;
}

export function convertLinear(amount, from, to, extras = {}) {
  if (from.category !== to.category) return { error: 'Use units from one category' };
  const base = toBase(amount, from, extras);
  const out = fromBase(base, to, extras);
  if (!Number.isFinite(out) && Number.isFinite(amount) && amount !== 0) {
    return { amount: out };
  }
  return { amount: out };
}

export function parse(input, extras = {}, category = null) {
  const tokens = tokenize(input, extras, category);
  if (tokens.some((token) => token.type === 'error')) {
    const bad = tokens.find((token) => token.type === 'error');
    return fail(bad.error, bad);
  }
  return new Parser(tokens, extras, category).parse();
}

export { CATEGORY_LABELS, allUnits };
