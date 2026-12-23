import {
  CATEGORY_IDS,
  CATEGORY_LABELS,
  CATEGORY_NOTES,
  CUSTOM_BLOCKED,
  DEFAULT_RATES,
  unitsIn,
  linearUnits,
  validateCustomUnit,
} from './units.js';
import { interpret } from './convert.js';
import { formatNumber, copyText, precisionLabel } from './format.js';
import { createStore } from './store.js';

const ICONS = {
  length: '<path d="M2 11h12M4 11V8M7 11V6M10 11V8M13 11V5"></path>',
  mass: '<path d="M5 6h6l2 7H3L5 6zM8 6V4"></path>',
  temperature: '<path d="M8 2v8M8 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"></path>',
  area: '<rect x="3" y="3" width="10" height="10"></rect>',
  volume: '<path d="M3 5l5-2 5 2v7l-5 2-5-2V5zM8 3v11"></path>',
  cooking: '<path d="M4 7h8v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7zM6 7V5h4v2"></path>',
  speed: '<path d="M3 11a5 5 0 1 1 10 0M8 11l3-3"></path>',
  time: '<circle cx="8" cy="8" r="5.5"></circle><path d="M8 5v3.5L10 10"></path>',
  pressure: '<path d="M3 8h10M8 3v10M5 5l6 6"></path>',
  energy: '<path d="M9 2L4 9h4l-1 5 5-7H8l1-5z"></path>',
  power: '<path d="M4 8h3l1-3 2 6 1-3h3"></path>',
  data: '<rect x="3" y="4" width="10" height="8"></rect><path d="M6 12v1h4v-1"></path>',
  angle: '<path d="M3 13h10M3 13L12 4"></path>',
  fuel: '<path d="M5 3h5v10H5zM10 6h2v5"></path>',
  currency: '<circle cx="8" cy="8" r="5.5"></circle><path d="M8 5v6M6.5 6.5h3M6.5 9.5h3"></path>',
  copy: '<rect x="5" y="5" width="8" height="8"></rect><path d="M3 11V3h8"></path>',
  pin: '<path d="M8 2v5M5 7h6l-1 3H6L5 7zM8 10v4"></path>',
  star: '<path d="M8 2.5l1.6 3.3 3.6.5-2.6 2.6.6 3.6L8 10.8 4.8 12.5l.6-3.6L2.8 6.3l3.6-.5L8 2.5z"></path>',
};

const storage = (() => {
  try {
    const probe = '__velliquot__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
})();

const store = createStore(storage);
let state = store.load();
let query = '';
let search = '';
let selectedId = null;
let targetId = null;
let pendingFavorite = null;
let lastValid = null;
let drawer = null;
let toastTimer = 0;
let customEdit = null;

const els = {
  app: document.getElementById('app'),
  quantity: document.getElementById('quantity'),
  overlay: document.getElementById('quantity-overlay'),
  status: document.getElementById('status'),
  detected: document.getElementById('detected-category'),
  categories: document.getElementById('category-list'),
  resultsTitle: document.getElementById('results-title'),
  note: document.getElementById('category-note'),
  examples: document.getElementById('example-strip'),
  which: document.getElementById('which-unit'),
  grid: document.getElementById('results-grid'),
  emptySearch: document.getElementById('empty-search'),
  find: document.getElementById('find-unit'),
  ratesBtn: document.getElementById('btn-rates'),
  pinList: document.getElementById('pin-list'),
  pinCount: document.getElementById('pin-count'),
  pinEmpty: document.getElementById('pin-empty'),
  precisionBtn: document.getElementById('btn-precision'),
  precisionMenu: document.getElementById('precision-menu'),
  precisionField: document.getElementById('precision-field'),
  precisionValue: document.getElementById('precision-value'),
  precisionFieldLabel: document.getElementById('precision-field-label'),
  drawerRoot: document.getElementById('drawer-root'),
  drawerPanel: document.getElementById('drawer'),
  drawerTitle: document.getElementById('drawer-title'),
  drawerBody: document.getElementById('drawer-body'),
  toast: document.getElementById('toast'),
  storageNote: document.getElementById('storage-note'),
};

function persist() {
  store.save(state);
  if (store.memoryOnly) els.storageNote.hidden = false;
}

function extras() {
  return { customUnits: state.customUnits, rates: state.rates };
}

function currentUnits() {
  return unitsIn(state.category, extras());
}

function svg(name) {
  return `<svg viewBox="0 0 16 16" aria-hidden="true">${ICONS[name]}</svg>`;
}

function showToast(text) {
  els.toast.hidden = false;
  els.toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 1600);
}

function setStatus(text) {
  els.status.textContent = text;
}

function syncOverlay() {
  els.overlay.scrollLeft = els.quantity.scrollLeft;
}

function markInvalid(token) {
  const value = els.quantity.value;
  if (!token) {
    els.overlay.textContent = value;
    els.quantity.removeAttribute('aria-invalid');
    return;
  }
  els.quantity.setAttribute('aria-invalid', 'true');
  const start = token.start ?? 0;
  const end = token.end ?? value.length;
  els.overlay.innerHTML = `${escapeHtml(value.slice(0, start))}<span class="bad">${escapeHtml(value.slice(start, end))}</span>${escapeHtml(value.slice(end))}`;
  syncOverlay();
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function favoriteKey(unit) {
  return `${unit.category}:${unit.id}`;
}

function isFavorite(unit) {
  return state.favorites.some((item) => item.category === unit.category && item.id === unit.id);
}

function renderCategories() {
  els.categories.innerHTML = CATEGORY_IDS.map((id) => {
    const current = id === state.category;
    return `<button type="button" class="cat-btn" data-category="${id}" ${current ? 'aria-current="true"' : ''}>${svg(id)}<span>${CATEGORY_LABELS[id]}</span></button>`;
  }).join('');
}

function visibleRows(result) {
  const units = currentUnits();
  const q = search.trim().toLowerCase();
  return units.filter((unit) => {
    if (!q) return true;
    return unit.name.toLowerCase().includes(q) || unit.symbol.toLowerCase().includes(q);
  }).map((unit) => {
    const found = result?.results?.find((row) => row.unit.id === unit.id);
    return { unit, value: found ? found.value : null };
  });
}

function defaultSelection(result, rows) {
  if (result?.target) return result.target.id;
  if (pendingFavorite && rows.some((row) => row.unit.id === pendingFavorite)) return pendingFavorite;
  const sourceId = result?.sourceUnit?.id;
  const first = rows.find((row) => row.unit.id !== sourceId) || rows[0];
  return first ? first.unit.id : null;
}

function renderResults(result) {
  const units = currentUnits();
  els.resultsTitle.textContent = `${CATEGORY_LABELS[state.category]} · ${units.length} units`;
  els.detected.textContent = CATEGORY_LABELS[state.category];
  els.ratesBtn.hidden = state.category !== 'currency';
  const note = CATEGORY_NOTES[state.category];
  els.note.hidden = !note;
  els.note.textContent = note || '';
  if (state.category === 'currency' && state.rates.example) {
    els.note.hidden = false;
    els.note.textContent = 'Manual rates, not live. Example rates, not live quotes.';
  }

  const empty = !query.trim();
  els.examples.hidden = !empty;

  if (result?.ambiguous) {
    els.which.hidden = false;
    els.which.innerHTML = `<span>Which unit?</span>${result.ambiguous.map((unit) => `<button type="button" class="example" data-replace="${escapeHtml(unit.symbol)}">${escapeHtml(unit.name)}</button>`).join('')}`;
  } else {
    els.which.hidden = true;
    els.which.innerHTML = '';
  }

  const rows = visibleRows(result?.ok ? result : null);
  els.emptySearch.hidden = rows.length > 0;
  els.grid.hidden = rows.length === 0;

  if (!selectedId || !rows.some((row) => row.unit.id === selectedId)) {
    selectedId = defaultSelection(result, rows);
  }
  if (result?.target) targetId = result.target.id;
  else if (!query.toLowerCase().includes(' to ') && !/\s(in|as)\s+\S+$/i.test(query)) {
    if (!result?.pendingTarget) targetId = result?.target?.id || null;
  }
  if (result?.ok && result.target) targetId = result.target.id;
  if (result?.ok && !result.target && !result.pendingTarget) targetId = null;

  let html = '';
  let lastGroup = null;
  for (const row of rows) {
    if (state.category === 'data' && row.unit.group && row.unit.group !== lastGroup) {
      lastGroup = row.unit.group;
      html += `<div class="group-head">${row.unit.group === 'si' ? 'SI · powers of 1000' : 'IEC · powers of 1024'}</div>`;
    }
    const selected = row.unit.id === selectedId;
    const shown = result?.ok && row.value != null ? formatNumber(row.value, state.precision) : '—';
    const fav = isFavorite(row.unit);
    html += `<div class="row" role="row" tabindex="${selected ? '0' : '-1'}" aria-selected="${selected}" data-id="${row.unit.id}">
      <div class="sym" role="gridcell">${escapeHtml(row.unit.symbol)}</div>
      <div class="name" role="gridcell">${escapeHtml(row.unit.name)}${row.unit.id === targetId ? '<span class="target-label">Target</span>' : ''}</div>
      <div class="value" role="gridcell">${escapeHtml(shown)}</div>
      <div class="row-actions">
        <button type="button" class="row-action" data-copy="${row.unit.id}" aria-label="Copy" title="Copy" ${result?.ok ? '' : 'disabled'}>${svg('copy')}</button>
        <button type="button" class="row-action" data-pin="${row.unit.id}" aria-label="Pin" title="Pin" ${result?.ok ? '' : 'disabled'}>${svg('pin')}</button>
        <button type="button" class="row-action${fav ? ' starred' : ''}" data-fav="${row.unit.id}" aria-label="Favorite" title="Favorite" aria-pressed="${fav}">${svg('star')}</button>
      </div>
    </div>`;
  }
  els.grid.innerHTML = html;
}

function renderPins() {
  els.pinCount.textContent = String(state.pins.length);
  if (!state.pins.length) {
    els.pinList.innerHTML = '<p class="empty-copy" id="pin-empty">Pin a result to compare it with your next conversion.</p>';
    return;
  }
  els.pinList.innerHTML = state.pins.map((pin, index) => `
    <article class="slip">
      <div>
        <button type="button" class="slip-source" data-restore="${index}">${escapeHtml(pin.expression)}</button>
        <div class="slip-result">${escapeHtml(pin.display)} ${escapeHtml(pin.symbol)}</div>
      </div>
      <div class="slip-actions">
        <button type="button" class="slip-btn" data-pin-copy="${index}">Copy</button>
        <button type="button" class="slip-btn" data-pin-remove="${index}">Remove</button>
      </div>
    </article>
  `).join('');
}

function evaluate() {
  const result = interpret(query, {
    category: state.category,
    customUnits: state.customUnits,
    rates: state.rates,
    precision: state.precision,
  });

  if (result.ok && result.category && result.category !== state.category) {
    state.category = result.category;
    persist();
    renderCategories();
    search = '';
    els.find.value = '';
  }

  if (result.empty) {
    lastValid = null;
    selectedId = defaultSelection(null, visibleRows(null));
    targetId = pendingFavorite;
    markInvalid(null);
    setStatus('Choose an example or type a number and unit.');
    renderResults(null);
    return result;
  }

  if (result.ok) {
    lastValid = result;
    if (result.target) {
      selectedId = result.target.id;
      targetId = result.target.id;
      pendingFavorite = null;
      if (search) {
        search = '';
        els.find.value = '';
      }
    }
    markInvalid(null);
    setStatus(result.status);
    renderResults(result);
    if (result.target) {
      const row = els.grid.querySelector(`[data-id="${result.target.id}"]`);
      row?.scrollIntoView({ block: 'nearest' });
    }
    return result;
  }

  if (result.incomplete && result.status === 'Enter a target unit' && lastValid) {
    markInvalid(null);
    setStatus('Enter a target unit');
    renderResults(lastValid);
    return result;
  }

  lastValid = result.ambiguous ? result : null;
  markInvalid(result.token);
  setStatus(result.status || result.error || '');
  renderResults(result.ambiguous ? result : null);
  return result;
}

function selectedRow() {
  return lastValid?.results?.find((row) => row.unit.id === selectedId) || null;
}

async function copySelection(unitId = selectedId) {
  const row = lastValid?.results?.find((item) => item.unit.id === unitId);
  if (!row) return;
  const text = copyText(row.value, row.unit.symbol, state.precision);
  try {
    await navigator.clipboard.writeText(text);
    showToast(`Copied ${text}`);
    rememberHistory();
  } catch {
    const node = els.grid.querySelector(`[data-id="${unitId}"] .value`);
    if (node) {
      const range = document.createRange();
      range.selectNodeContents(node);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
    showToast('Press ⌘C to copy');
  }
}

function pinSelection(unitId = selectedId) {
  const row = lastValid?.results?.find((item) => item.unit.id === unitId);
  if (!row || !query.trim()) return;
  state.pins.push({
    expression: query.trim(),
    display: formatNumber(row.value, state.precision),
    symbol: row.unit.symbol,
    value: row.value,
    precision: { ...state.precision },
    rates: JSON.parse(JSON.stringify(state.rates)),
  });
  persist();
  renderPins();
  rememberHistory();
}

function rememberHistory() {
  if (!lastValid?.ok || !query.trim()) return;
  store.addHistory({ expression: query.trim(), category: lastValid.category });
  state = store.load();
}

function moveSelection(delta) {
  const rows = [...els.grid.querySelectorAll('.row')];
  if (!rows.length) return;
  const index = Math.max(0, rows.findIndex((row) => row.dataset.id === selectedId));
  const next = rows[Math.min(rows.length - 1, Math.max(0, index + delta))];
  selectedId = next.dataset.id;
  renderResults(lastValid);
  const active = els.grid.querySelector(`[data-id="${selectedId}"]`);
  active?.focus();
  active?.scrollIntoView({ block: 'nearest' });
}

function clearQuantity() {
  query = '';
  els.quantity.value = '';
  search = '';
  els.find.value = '';
  pendingFavorite = null;
  evaluate();
  els.quantity.focus();
}

function setCategory(id, manual) {
  state.category = id;
  persist();
  renderCategories();
  if (manual) {
    query = '';
    els.quantity.value = '';
    search = '';
    els.find.value = '';
    pendingFavorite = null;
    targetId = null;
  }
  evaluate();
  if (manual) els.quantity.focus();
}

function applyFavorite(item) {
  const unit = unitsIn(item.category, extras()).find((entry) => entry.id === item.id);
  if (!unit) return;
  closeDrawer();
  if (lastValid?.ok && lastValid.category === item.category) {
    const base = query.replace(/\s+(to|in|as)\s+\S*$/i, '').trim();
    query = `${base} to ${unit.symbol}`;
    els.quantity.value = query;
    evaluate();
    els.quantity.focus();
    return;
  }
  setCategory(item.category, true);
  pendingFavorite = item.id;
  selectedId = item.id;
  renderResults(null);
}

function openPrecision() {
  const open = els.precisionMenu.hidden;
  els.precisionMenu.hidden = !open;
  els.precisionBtn.setAttribute('aria-expanded', String(open));
  syncPrecisionMenu();
}

function closePrecision() {
  els.precisionMenu.hidden = true;
  els.precisionBtn.setAttribute('aria-expanded', 'false');
}

function syncPrecisionMenu() {
  els.precisionBtn.textContent = precisionLabel(state.precision);
  for (const input of els.precisionMenu.querySelectorAll('input[name="precision-mode"]')) {
    input.checked = input.value === state.precision.mode;
  }
  const mode = state.precision.mode;
  els.precisionField.hidden = mode === 'auto';
  if (mode === 'decimals') {
    els.precisionFieldLabel.textContent = 'Places';
    els.precisionValue.min = '0';
    els.precisionValue.max = '10';
    els.precisionValue.value = String(state.precision.decimals);
  } else if (mode === 'sig') {
    els.precisionFieldLabel.textContent = 'Figures';
    els.precisionValue.min = '1';
    els.precisionValue.max = '12';
    els.precisionValue.value = String(state.precision.sig);
  }
}

function focusables(root) {
  return [...root.querySelectorAll('button, input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((node) => !node.disabled && node.offsetParent !== null);
}

function openDrawer(kind, opener) {
  drawer = { kind, opener };
  els.drawerRoot.hidden = false;
  els.app.classList.add('inert');
  els.app.setAttribute('inert', '');
  renderDrawer();
  const first = focusables(els.drawerPanel)[0];
  first?.focus();
}

function closeDrawer() {
  if (!drawer) return;
  const opener = drawer.opener;
  drawer = null;
  customEdit = null;
  els.drawerRoot.hidden = true;
  els.app.classList.remove('inert');
  els.app.removeAttribute('inert');
  opener?.focus();
}

function renderDrawer() {
  if (!drawer) return;
  const titles = {
    history: 'History',
    favorites: 'Favorites',
    custom: 'Custom units',
    rates: 'Edit rates',
  };
  els.drawerTitle.textContent = titles[drawer.kind];
  if (drawer.kind === 'history') renderHistoryDrawer();
  if (drawer.kind === 'favorites') renderFavoritesDrawer();
  if (drawer.kind === 'custom') renderCustomDrawer();
  if (drawer.kind === 'rates') renderRatesDrawer();
}

function renderHistoryDrawer() {
  if (!state.history.length) {
    els.drawerBody.innerHTML = '<p class="empty-copy">No recent conversions.</p>';
    return;
  }
  els.drawerBody.innerHTML = state.history.map((item, index) => `
    <button type="button" class="drawer-row" data-history="${index}">
      <span>${escapeHtml(item.expression)}</span>
      <span class="muted">${escapeHtml(CATEGORY_LABELS[item.category] || item.category)}</span>
    </button>
  `).join('');
}

function renderFavoritesDrawer() {
  if (!state.favorites.length) {
    els.drawerBody.innerHTML = '<p class="empty-copy">Star a unit to find it here.</p>';
    return;
  }
  els.drawerBody.innerHTML = CATEGORY_IDS.map((category) => {
    const items = state.favorites.filter((item) => item.category === category);
    if (!items.length) return '';
    return `<p class="note">${CATEGORY_LABELS[category]}</p>${items.map((item) => {
      const unit = unitsIn(category, extras()).find((entry) => entry.id === item.id);
      if (!unit) return '';
      return `<button type="button" class="drawer-row" data-fav-open="${category}:${item.id}"><span>${escapeHtml(unit.name)}</span><span class="muted">${escapeHtml(unit.symbol)}</span></button>`;
    }).join('')}`;
  }).join('');
}

function renderCustomDrawer() {
  const list = state.customUnits.map((unit) => `
    <div class="drawer-row">
      <span>${escapeHtml(unit.name)} · ${escapeHtml(unit.symbol)}</span>
      <button type="button" class="text-btn" data-edit-custom="${unit.id}">Edit</button>
    </div>
  `).join('');
  const editing = customEdit || { name: '', symbol: '', category: 'length', factor: '', baseId: 'm' };
  const bases = linearUnits(editing.category || 'length', extras());
  els.drawerBody.innerHTML = `
    ${list || '<p class="empty-copy">No custom units yet.</p>'}
    <form class="form" id="custom-form">
      <label>Name <input name="name" value="${escapeHtml(editing.name)}" required></label>
      <label>Symbol <input name="symbol" value="${escapeHtml(editing.symbol)}" required></label>
      <label>Category
        <select name="category">
          ${CATEGORY_IDS.filter((id) => !CUSTOM_BLOCKED.has(id)).map((id) => `<option value="${id}" ${id === editing.category ? 'selected' : ''}>${CATEGORY_LABELS[id]}</option>`).join('')}
        </select>
      </label>
      <label>1 unit equals <input name="factor" value="${escapeHtml(editing.factor)}" inputmode="decimal"></label>
      <label>Base unit
        <select name="baseId">
          ${bases.map((unit) => `<option value="${unit.id}" ${unit.id === editing.baseId ? 'selected' : ''}>${escapeHtml(unit.name)}</option>`).join('')}
        </select>
      </label>
      <p class="form-error" id="custom-error" hidden></p>
      <div class="form-actions">
        <button type="submit" class="text-btn">Save</button>
        <button type="button" class="text-btn" id="custom-cancel">Cancel</button>
        <button type="button" class="text-btn" id="custom-add">Add unit</button>
      </div>
    </form>
  `;
}

function renderRatesDrawer() {
  const codes = Object.keys(state.rates.rates);
  els.drawerBody.innerHTML = `
    <p class="note">Manual rates, not live</p>
    ${state.rates.example ? '<p class="muted">Example rates, not live quotes.</p>' : ''}
    ${codes.length < 2 ? '<p class="empty-copy">Add a currency and rate to start.</p>' : ''}
    <label class="form">Base currency
      <input id="rate-base" value="${escapeHtml(state.rates.base)}" maxlength="3">
    </label>
    <div class="rate-head"><span>Code</span><span>Units per 1 ${escapeHtml(state.rates.base)}</span></div>
    ${codes.map((code) => `
      <div class="rate-row">
        <input data-code="${code}" value="${code}" maxlength="3">
        <input data-rate="${code}" value="${state.rates.rates[code]}">
      </div>
    `).join('')}
    <p class="form-error" id="rate-error" hidden></p>
    <div class="form-actions">
      <button type="button" class="text-btn" id="rate-add">Add currency</button>
      <button type="button" class="text-btn" id="rate-save">Save rates</button>
    </div>
  `;
}

function saveCustom(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  const def = {
    id: customEdit?.id || `custom-${Date.now()}`,
    name: data.name.trim(),
    symbol: data.symbol.trim(),
    category: data.category,
    factor: Number(data.factor),
    baseId: data.baseId,
  };
  const error = validateCustomUnit(def, {
    customUnits: state.customUnits.filter((unit) => unit.id !== def.id),
    rates: state.rates,
  });
  const box = document.getElementById('custom-error');
  if (error) {
    box.hidden = false;
    box.textContent = error;
    return;
  }
  state.customUnits = [...state.customUnits.filter((unit) => unit.id !== def.id), def];
  persist();
  customEdit = null;
  renderCustomDrawer();
  evaluate();
}

function saveRates() {
  const error = document.getElementById('rate-error');
  const next = {};
  const rows = [...els.drawerBody.querySelectorAll('.rate-row')];
  for (const row of rows) {
    const code = row.querySelector('[data-code]').value.trim().toUpperCase();
    const rate = Number(row.querySelector('[data-rate]').value);
    if (!/^[A-Z]{3}$/.test(code) || next[code] != null) {
      error.hidden = false;
      error.textContent = 'Enter a unique three-letter code';
      return;
    }
    if (!Number.isFinite(rate) || rate <= 0) {
      error.hidden = false;
      error.textContent = 'Enter a rate above zero';
      return;
    }
    next[code] = rate;
  }
  let base = document.getElementById('rate-base').value.trim().toUpperCase();
  if (!next[base]) {
    error.hidden = false;
    error.textContent = 'Enter a unique three-letter code';
    return;
  }
  if (base !== state.rates.base && next[base]) {
    const pivot = next[base];
    for (const code of Object.keys(next)) next[code] = next[code] / pivot;
    next[base] = 1;
  } else {
    next[base] = 1;
  }
  state.rates = { base, example: false, rates: next };
  persist();
  closeDrawer();
  evaluate();
}

function bind() {
  els.quantity.addEventListener('input', () => {
    query = els.quantity.value;
    evaluate();
    syncOverlay();
  });
  els.quantity.addEventListener('scroll', syncOverlay);
  els.quantity.addEventListener('blur', () => {
    if (lastValid?.ok) rememberHistory();
  });

  document.getElementById('btn-clear').addEventListener('click', clearQuantity);
  document.getElementById('btn-clear-search').addEventListener('click', () => {
    search = '';
    els.find.value = '';
    renderResults(lastValid);
    els.find.focus();
  });

  els.find.addEventListener('input', () => {
    search = els.find.value;
    renderResults(lastValid);
  });

  els.examples.addEventListener('click', (event) => {
    const button = event.target.closest('[data-example]');
    if (!button) return;
    query = button.dataset.example;
    els.quantity.value = query;
    evaluate();
    els.quantity.focus();
  });

  els.which.addEventListener('click', (event) => {
    const button = event.target.closest('[data-replace]');
    if (!button || !lastValid?.token) return;
    const token = lastValid.token;
    query = `${query.slice(0, token.start)}${button.dataset.replace}${query.slice(token.end)}`;
    els.quantity.value = query;
    evaluate();
    els.quantity.focus();
  });

  els.categories.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    setCategory(button.dataset.category, true);
  });

  els.grid.addEventListener('click', (event) => {
    const copy = event.target.closest('[data-copy]');
    const pin = event.target.closest('[data-pin]');
    const fav = event.target.closest('[data-fav]');
    const row = event.target.closest('.row');
    if (copy) {
      event.stopPropagation();
      copySelection(copy.dataset.copy);
      return;
    }
    if (pin) {
      event.stopPropagation();
      pinSelection(pin.dataset.pin);
      return;
    }
    if (fav) {
      event.stopPropagation();
      const unit = currentUnits().find((item) => item.id === fav.dataset.fav);
      if (!unit) return;
      const key = favoriteKey(unit);
      if (isFavorite(unit)) state.favorites = state.favorites.filter((item) => `${item.category}:${item.id}` !== key);
      else state.favorites.push({ category: unit.category, id: unit.id });
      persist();
      renderResults(lastValid);
      return;
    }
    if (row) {
      selectedId = row.dataset.id;
      renderResults(lastValid);
    }
  });

  els.pinList.addEventListener('click', async (event) => {
    const restore = event.target.closest('[data-restore]');
    const copy = event.target.closest('[data-pin-copy]');
    const remove = event.target.closest('[data-pin-remove]');
    if (restore) {
      const pin = state.pins[Number(restore.dataset.restore)];
      query = pin.expression;
      els.quantity.value = query;
      evaluate();
      els.quantity.focus();
    }
    if (copy) {
      const pin = state.pins[Number(copy.dataset.pinCopy)];
      const text = `${pin.display} ${pin.symbol}`;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied ${text}`);
      } catch {
        showToast('Press ⌘C to copy');
      }
    }
    if (remove) {
      state.pins.splice(Number(remove.dataset.pinRemove), 1);
      persist();
      renderPins();
    }
  });

  document.getElementById('btn-history').addEventListener('click', (event) => openDrawer('history', event.currentTarget));
  document.getElementById('btn-favorites').addEventListener('click', (event) => openDrawer('favorites', event.currentTarget));
  document.getElementById('btn-custom').addEventListener('click', (event) => openDrawer('custom', event.currentTarget));
  els.ratesBtn.addEventListener('click', (event) => openDrawer('rates', event.currentTarget));
  document.getElementById('drawer-close').addEventListener('click', closeDrawer);

  els.drawerBody.addEventListener('click', (event) => {
    const history = event.target.closest('[data-history]');
    const fav = event.target.closest('[data-fav-open]');
    const edit = event.target.closest('[data-edit-custom]');
    if (history) {
      const item = state.history[Number(history.dataset.history)];
      query = item.expression;
      els.quantity.value = query;
      closeDrawer();
      evaluate();
      els.quantity.focus();
    }
    if (fav) {
      const [category, id] = fav.dataset.favOpen.split(':');
      applyFavorite({ category, id });
    }
    if (edit) {
      customEdit = state.customUnits.find((unit) => unit.id === edit.dataset.editCustom);
      renderCustomDrawer();
    }
    if (event.target.id === 'custom-cancel') {
      customEdit = null;
      renderCustomDrawer();
    }
    if (event.target.id === 'custom-add') {
      customEdit = { name: '', symbol: '', category: state.category === 'temperature' || state.category === 'fuel' || state.category === 'currency' ? 'length' : state.category, factor: '', baseId: linearUnits('length')[0].id };
      renderCustomDrawer();
    }
    if (event.target.id === 'rate-add') {
      state.rates.rates.XXX = 1;
      renderRatesDrawer();
    }
    if (event.target.id === 'rate-save') saveRates();
  });

  els.drawerBody.addEventListener('change', (event) => {
    if (event.target.name === 'category') {
      const bases = linearUnits(event.target.value, extras());
      const select = els.drawerBody.querySelector('select[name="baseId"]');
      select.innerHTML = bases.map((unit) => `<option value="${unit.id}">${escapeHtml(unit.name)}</option>`).join('');
    }
  });

  els.drawerBody.addEventListener('submit', (event) => {
    if (event.target.id === 'custom-form') {
      event.preventDefault();
      saveCustom(event.target);
    }
  });

  els.precisionBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    openPrecision();
  });
  els.precisionMenu.addEventListener('change', (event) => {
    if (event.target.name === 'precision-mode') {
      state.precision.mode = event.target.value;
      persist();
      syncPrecisionMenu();
      evaluate();
    }
  });
  els.precisionValue.addEventListener('input', () => {
    const value = Number(els.precisionValue.value);
    if (state.precision.mode === 'decimals' && value >= 0 && value <= 10) {
      state.precision.decimals = value;
      persist();
      evaluate();
    }
    if (state.precision.mode === 'sig' && value >= 1 && value <= 12) {
      state.precision.sig = value;
      persist();
      evaluate();
    }
  });

  document.addEventListener('click', (event) => {
    if (!els.precisionMenu.hidden && !event.target.closest('.precision-wrap')) closePrecision();
  });

  document.addEventListener('keydown', (event) => {
    const meta = event.metaKey || event.ctrlKey;
    if (meta && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      els.quantity.focus();
      els.quantity.select();
      return;
    }
    if (meta && event.key.toLowerCase() === 'c' && document.activeElement?.classList.contains('row')) {
      event.preventDefault();
      copySelection();
      return;
    }
    if (event.key === 'Escape') {
      if (drawer) {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (!els.precisionMenu.hidden) {
        event.preventDefault();
        closePrecision();
        return;
      }
      if (document.activeElement === els.find && els.find.value) {
        search = '';
        els.find.value = '';
        renderResults(lastValid);
        return;
      }
      if (document.activeElement === els.quantity || query) {
        clearQuantity();
      }
      return;
    }
    if (drawer && event.key === 'Tab') {
      const nodes = focusables(els.drawerPanel);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
    if (meta && event.key === 'Enter') {
      event.preventDefault();
      pinSelection();
      return;
    }
    if (event.key === 'ArrowDown' && (document.activeElement === els.quantity || document.activeElement?.classList.contains('row'))) {
      event.preventDefault();
      moveSelection(1);
    }
    if (event.key === 'ArrowUp' && (document.activeElement === els.quantity || document.activeElement?.classList.contains('row'))) {
      event.preventDefault();
      moveSelection(-1);
    }
    if (event.key === 'Enter' && (document.activeElement === els.quantity || document.activeElement?.classList.contains('row'))) {
      event.preventDefault();
      copySelection();
    }
    if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && document.activeElement?.classList.contains('row')) {
      const actions = [...document.activeElement.querySelectorAll('.row-action')];
      if (!actions.length) return;
      event.preventDefault();
      if (event.key === 'ArrowRight') actions[0].focus();
    }
  });
}

function start() {
  if (!CATEGORY_IDS.includes(state.category)) state.category = 'length';
  if (!state.rates?.rates) state.rates = { ...DEFAULT_RATES, rates: { ...DEFAULT_RATES.rates } };
  if (store.memoryOnly) els.storageNote.hidden = false;
  renderCategories();
  renderPins();
  syncPrecisionMenu();
  bind();
  evaluate();
  els.quantity.focus();
}

start();
