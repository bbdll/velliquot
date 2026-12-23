function cleanNegativeZero(value) {
  if (Object.is(value, -0) || value === 0) return 0;
  return value;
}

function stripTrailingZeros(text) {
  if (!text.includes('.')) return text;
  return text.replace(/(\.\d*?[1-9])0+$/,'$1').replace(/\.0+$/,'').replace(/\.$/, '');
}

function toScientific(value, sig) {
  const abs = Math.abs(value);
  const exp = Math.floor(Math.log10(abs));
  const mant = value / 10 ** exp;
  let body = mant.toPrecision(sig);
  if (body.includes('e')) {
    const n = Number(body);
    body = String(n);
  }
  body = stripTrailingZeros(body);
  const sign = exp >= 0 ? '+' : '';
  return `${body}e${sign}${exp}`;
}

function autoFormat(value) {
  const n = cleanNegativeZero(value);
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs < 1e-6 || abs >= 1e10) return toScientific(n, 10);
  let text = n.toPrecision(10);
  if (/e/i.test(text)) {
    text = n.toFixed(Math.max(0, 10 - Math.floor(Math.log10(abs)) - 1));
  }
  text = stripTrailingZeros(text);
  if (text === '-0') return '0';
  return text;
}

function decimalFormat(value, places) {
  const n = cleanNegativeZero(value);
  if (!Number.isFinite(n)) return '—';
  const text = n.toFixed(places);
  if (Number(text) === 0) return (0).toFixed(places);
  return text;
}

function sigFormat(value, sig) {
  const n = cleanNegativeZero(value);
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  let text = n.toPrecision(sig);
  if (/e/i.test(text)) {
    const asNum = Number(text);
    const abs = Math.abs(asNum);
    if (abs >= 1e-6 && abs < 1e10) {
      const digits = Math.max(0, sig - Math.floor(Math.log10(abs)) - 1);
      text = asNum.toFixed(digits);
    }
  }
  if (text === '-0' || Number(text) === 0) return '0';
  return text;
}

export function formatNumber(value, precision = { mode: 'auto' }) {
  if (value == null || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return '—';
  const mode = precision.mode || 'auto';
  if (mode === 'decimals') {
    const places = Math.min(10, Math.max(0, Number(precision.decimals ?? 2)));
    return decimalFormat(value, places);
  }
  if (mode === 'sig') {
    const sig = Math.min(12, Math.max(1, Number(precision.sig ?? 4)));
    return sigFormat(value, sig);
  }
  return autoFormat(value);
}

export function copyText(value, symbol, precision = { mode: 'auto' }) {
  return `${formatNumber(value, precision)} ${symbol}`;
}

export function precisionLabel(precision = { mode: 'auto' }) {
  if (precision.mode === 'decimals') return `Precision · ${precision.decimals ?? 2} decimals`;
  if (precision.mode === 'sig') return `Precision · ${precision.sig ?? 4} sig figs`;
  return 'Precision · Auto';
}
