'use strict';

const api = window.boardAPI;

const DEFAULT_PRODUCER_ROSTER = [
  { name: '肖维', color: '#2f7d5b' },
  { name: '张梦军', color: '#4a74a8' },
  { name: '石鑫宇', color: '#c18035' },
  { name: '周子恒', color: '#7b5aa8' },
  { name: '徐紫珊', color: '#b85b74' },
];
const PRODUCER_COLORS = Object.fromEntries(
  DEFAULT_PRODUCER_ROSTER.map((person) => [person.name, person.color]),
);
const PRODUCER_PALETTE = [
  '#2f7d5b',
  '#4a74a8',
  '#c18035',
  '#7b5aa8',
  '#b85b74',
  '#5b7f86',
  '#8a6a45',
  '#6f7a45',
  '#9a5d5d',
];
const FALLBACK_PRODUCER_COLORS = ['#5b7f86', '#8a6a45', '#6f7a45', '#9a5d5d'];
const MAX_PRODUCERS_PER_EPISODE = 2;
const MAX_ROSTER = 30;
const MIN_TOTAL = 1;
const MAX_TOTAL = 200;
const MIN_COLUMNS = 3;
const MAX_COLUMNS = 10;
const GAP = 12;
const MAX_TITLE = 40;
const MAX_PRODUCER = 40;
const MAX_PROJECTS = 100;

const STATUS_NONE = 'none';
const STATUS_DONE = 'done';
const STATUS_PARTIAL = 'partial';

const els = {
  titleInput: document.getElementById('titleInput'),
  projectBtn: document.getElementById('projectBtn'),
  projectMenu: document.getElementById('projectMenu'),
  projectList: document.getElementById('projectList'),
  projectCount: document.getElementById('projectCount'),
  deleteProjectBtn: document.getElementById('deleteProjectBtn'),
  totalInput: document.getElementById('totalInput'),
  columnSelect: document.getElementById('columnSelect'),
  dateInput: document.getElementById('dateInput'),
  dateMeta: document.getElementById('dateMeta'),
  minusBtn: document.getElementById('minusBtn'),
  plusBtn: document.getElementById('plusBtn'),
  batchBtn: document.getElementById('batchBtn'),
  grid: document.getElementById('grid'),
  boardWrap: document.getElementById('boardWrap'),
  doneNum: document.getElementById('doneNum'),
  totalNum: document.getElementById('totalNum'),
  epCountMeta: document.getElementById('epCountMeta'),
  partialWrap: document.getElementById('partialWrap'),
  partialMeta: document.getElementById('partialMeta'),
  progressFill: document.getElementById('progressFill'),
  progressPartial: document.getElementById('progressPartial'),
  percentText: document.getElementById('percentText'),
  stats: document.querySelector('.stats'),
  saveDot: document.getElementById('saveDot'),
  saveText: document.getElementById('saveText'),
  pinBtn: document.getElementById('pinBtn'),
  pinLabel: document.getElementById('pinLabel'),
  panelsBtn: document.getElementById('panelsBtn'),
  panelBadge: document.getElementById('panelBadge'),
  filterBar: document.getElementById('filterBar'),
  filterDot: document.getElementById('filterDot'),
  filterName: document.getElementById('filterName'),
  filterCount: document.getElementById('filterCount'),
  clearFilterBtn: document.getElementById('clearFilterBtn'),
  sidePanel: document.getElementById('sidePanel'),
  closeSidePanel: document.getElementById('closeSidePanel'),
  tabRevisions: document.getElementById('tabRevisions'),
  tabWorkload: document.getElementById('tabWorkload'),
  tabProjects: document.getElementById('tabProjects'),
  tabSchedule: document.getElementById('tabSchedule'),
  panelRevisions: document.getElementById('panelRevisions'),
  panelWorkload: document.getElementById('panelWorkload'),
  panelProjects: document.getElementById('panelProjects'),
  panelSchedule: document.getElementById('panelSchedule'),
  startDateInput: document.getElementById('startDateInput'),
  scheduleDateInput: document.getElementById('scheduleDateInput'),
  scheduleTimeline: document.getElementById('scheduleTimeline'),
  scheduleEmpty: document.getElementById('scheduleEmpty'),
  calendarMonth: document.getElementById('calendarMonth'),
  calendarPrev: document.getElementById('calendarPrev'),
  calendarNext: document.getElementById('calendarNext'),
  calendarToday: document.getElementById('calendarToday'),
  scheduleCalendar: document.getElementById('scheduleCalendar'),
  calendarList: document.getElementById('calendarList'),
  revisionTabCount: document.getElementById('revisionTabCount'),
  revisionSummary: document.getElementById('revisionSummary'),
  revisionList: document.getElementById('revisionList'),
  revisionEmpty: document.getElementById('revisionEmpty'),
  workloadList: document.getElementById('workloadList'),
  workloadEmpty: document.getElementById('workloadEmpty'),
  clearProducerFilter: document.getElementById('clearProducerFilter'),
  projectOverviewCount: document.getElementById('projectOverviewCount'),
  projectOverviewList: document.getElementById('projectOverviewList'),
  overviewNewProject: document.getElementById('overviewNewProject'),
  moreBtn: document.getElementById('moreBtn'),
  moreMenu: document.getElementById('moreMenu'),
  menuBackdrop: document.getElementById('menuBackdrop'),
  resetBtn: document.getElementById('resetBtn'),
  resetModal: document.getElementById('resetModal'),
  resetTitle: document.getElementById('resetTitle'),
  resetDesc: document.getElementById('resetDesc'),
  cancelReset: document.getElementById('cancelReset'),
  confirmReset: document.getElementById('confirmReset'),
  toast: document.getElementById('toast'),
  toastText: document.getElementById('toastText'),
  toastUndo: document.getElementById('toastUndo'),
  batchBar: document.getElementById('batchBar'),
  batchCount: document.getElementById('batchCount'),
  batchSelectAll: document.getElementById('batchSelectAll'),
  batchProducerCount: document.getElementById('batchProducerCount'),
  batchProducerChips: document.getElementById('batchProducerChips'),
  batchStatusChips: document.getElementById('batchStatusChips'),
  batchApply: document.getElementById('batchApply'),
  batchExit: document.getElementById('batchExit'),
  statusPop: document.getElementById('statusPop'),
  producerPop: document.getElementById('producerPop'),
  producerPopList: document.getElementById('producerPopList'),
  producerPopNote: document.getElementById('producerPopNote'),
  producerClear: document.getElementById('producerClear'),
  producerManage: document.getElementById('producerManage'),
  producerDone: document.getElementById('producerDone'),
  manageProducersBtn: document.getElementById('manageProducersBtn'),
  producerModal: document.getElementById('producerModal'),
  producerRosterList: document.getElementById('producerRosterList'),
  rosterEmpty: document.getElementById('rosterEmpty'),
  rosterAdd: document.getElementById('rosterAdd'),
  rosterNote: document.getElementById('rosterNote'),
  rosterConfirm: document.getElementById('rosterConfirm'),
  rosterConfirmText: document.getElementById('rosterConfirmText'),
  rosterConfirmBack: document.getElementById('rosterConfirmBack'),
  rosterConfirmProceed: document.getElementById('rosterConfirmProceed'),
  cancelProducerModal: document.getElementById('cancelProducerModal'),
  saveProducerModal: document.getElementById('saveProducerModal'),
  projectModal: document.getElementById('projectModal'),
  projectForm: document.getElementById('projectForm'),
  newProjectTitle: document.getElementById('newProjectTitle'),
  newProjectStartDate: document.getElementById('newProjectStartDate'),
  newProjectDate: document.getElementById('newProjectDate'),
  newProjectTotal: document.getElementById('newProjectTotal'),
  newProjectColumns: document.getElementById('newProjectColumns'),
  cancelProject: document.getElementById('cancelProject'),
  deleteModal: document.getElementById('deleteModal'),
  deleteTitle: document.getElementById('deleteTitle'),
  deleteDesc: document.getElementById('deleteDesc'),
  cancelDelete: document.getElementById('cancelDelete'),
  confirmDelete: document.getElementById('confirmDelete'),
};

let state = null;
let pinned = true;
let saveTimer = null;
let dirty = false;
let pendingRevision = 0;
let toastTimer = null;
let activeUndo = null;
let fitFrame = 0;
let modalFocusTarget = null;
let pendingConfirmKind = 'reset';
let statusTarget = null;
let producerTarget = null;
let rosterDraft = [];
let rosterDraftSeq = 0;
let pendingRosterSave = null;
let batchMode = false;
let batchSelection = new Set();
let batchProducers = [];
let batchStatus = null;
let panelOpen = false;
let activePanel = 'revisions';
let producerFilter = null;
let locateTimer = null;
let calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function clampInt(value, min, max, fallback) {
  const number = Math.round(Number(value));
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function clampText(value, max) {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

function sanitizeDateValue(value) {
  if (typeof value !== 'string') return '';
  const text = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return '';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || year > 2999) return '';
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return '';
  }
  return text;
}

function formatDate(value) {
  return value ? value.replaceAll('-', '.') : '未设置日期';
}

function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function dateToDayNumber(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / 86400000;
}

function formatShortDate(value) {
  if (!value) return '未设置';
  return `${value.slice(5, 7)}.${value.slice(8, 10)}`;
}

function dayNumberToISO(day) {
  const date = new Date(day * 86400000);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
}

function formatMonthLabel(date) {
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月`;
}

function deliveryDaysLabel(value) {
  const target = dateToDayNumber(value);
  if (target === null) return '';
  const days = target - dateToDayNumber(todayISO());
  if (days < 0) return `已逾期 ${Math.abs(days)} 天`;
  if (days === 0) return '今天交付';
  return `还剩 ${days} 天`;
}

function newProjectId() {
  return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function createProject(overrides = {}) {
  return {
    id: overrides.id || newProjectId(),
    title: clampText(overrides.title || '', MAX_TITLE),
    startDate: sanitizeDateValue(overrides.startDate || ''),
    date: sanitizeDateValue(overrides.date || ''),
    total: clampInt(overrides.total, MIN_TOTAL, MAX_TOTAL, 24),
    columns: clampInt(overrides.columns, MIN_COLUMNS, MAX_COLUMNS, 7),
    producers: normalizeRoster(overrides.producers, []),
    episodes: overrides.episodes && typeof overrides.episodes === 'object'
      ? clone(overrides.episodes)
      : {},
  };
}

function createDefaultState() {
  const project = createProject();
  return {
    version: 2,
    activeProjectId: project.id,
    projects: [project],
    onboarded: false,
  };
}

function normalizeProducers(value) {
  const source = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? [value]
      : [];
  const producers = [];
  for (const item of source) {
    const name = clampText(item, MAX_PRODUCER).trim();
    if (!name || producers.includes(name)) continue;
    producers.push(name);
    if (producers.length === MAX_PRODUCERS_PER_EPISODE) break;
  }
  return producers;
}

function normalizeRoster(value, extraNames = []) {
  const source = Array.isArray(value) ? value : defaultRoster();
  const roster = [];
  const seen = new Set();
  for (const item of source) {
    const name = clampText(
      typeof item === 'string' ? item : item && item.name,
      MAX_PRODUCER,
    ).trim();
    if (!name || seen.has(name)) continue;
    const fallback =
      PRODUCER_COLORS[name] ||
      PRODUCER_PALETTE[roster.length % PRODUCER_PALETTE.length];
    const color = sanitizeHexColor(
      item && typeof item === 'object' ? item.color : '',
      fallback,
    );
    seen.add(name);
    roster.push({ name, color });
    if (roster.length === MAX_ROSTER) break;
  }
  for (const name of extraNames) {
    if (seen.has(name) || roster.length >= MAX_ROSTER) continue;
    seen.add(name);
    roster.push({
      name,
      color:
        PRODUCER_COLORS[name] ||
        FALLBACK_PRODUCER_COLORS[roster.length % FALLBACK_PRODUCER_COLORS.length],
    });
  }
  return roster;
}

function normalizeEpisode(raw) {
  if (!raw || typeof raw !== 'object') return null;
  let status = STATUS_NONE;
  if (raw.status === STATUS_DONE || raw.status === STATUS_PARTIAL) status = raw.status;
  else if (raw.done === true) status = STATUS_DONE;
  const producers = normalizeProducers(raw.producers ?? raw.producer);
  if (status === STATUS_NONE && !producers.length) return null;
  return { status, producers };
}

function normalizeProject(raw, index) {
  const source = raw && typeof raw === 'object' ? raw : {};
  let id =
    typeof source.id === 'string'
      ? source.id.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64)
      : '';
  if (!id) id = `project-${index + 1}`;

  const episodes = {};
  if (source.episodes && typeof source.episodes === 'object') {
    for (const key of Object.keys(source.episodes)) {
      const number = Number(key);
      if (!Number.isInteger(number) || number < 1 || number > MAX_TOTAL) continue;
      const episode = normalizeEpisode(source.episodes[key]);
      if (episode) episodes[number] = episode;
    }
  }

  const episodeNames = [];
  for (const episode of Object.values(episodes)) {
    for (const name of episode.producers) {
      if (!episodeNames.includes(name)) episodeNames.push(name);
    }
  }

  return {
    id,
    title: clampText(source.title, MAX_TITLE),
    startDate: sanitizeDateValue(source.startDate),
    date: sanitizeDateValue(source.date),
    total: clampInt(source.total, MIN_TOTAL, MAX_TOTAL, 24),
    columns: clampInt(source.columns, MIN_COLUMNS, MAX_COLUMNS, 7),
    producers: normalizeRoster(source.producers, episodeNames),
    episodes,
  };
}

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') return createDefaultState();

  const usedIds = new Set();
  const projects = [];
  const rawProjects = Array.isArray(raw.projects) ? raw.projects : [raw];
  for (const item of rawProjects) {
    const project = normalizeProject(item, projects.length);
    let id = project.id;
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${project.id}-${suffix}`;
      suffix += 1;
    }
    project.id = id;
    usedIds.add(id);
    projects.push(project);
    if (projects.length >= MAX_PROJECTS) break;
  }
  if (!projects.length) return createDefaultState();

  let activeProjectId =
    typeof raw.activeProjectId === 'string' ? raw.activeProjectId : '';
  if (!projects.some((project) => project.id === activeProjectId)) {
    activeProjectId = projects[0].id;
  }

  return {
    version: 2,
    activeProjectId,
    projects,
    onboarded: raw.onboarded === true,
  };
}

function currentProject() {
  return (
    state.projects.find((project) => project.id === state.activeProjectId) ||
    state.projects[0]
  );
}

function episodeAt(number) {
  const raw = currentProject().episodes[number];
  if (!raw) return { status: STATUS_NONE, producers: [] };
  return { status: raw.status, producers: [...raw.producers] };
}

function writeEpisode(number, episode) {
  const status =
    episode.status === STATUS_DONE || episode.status === STATUS_PARTIAL
      ? episode.status
      : STATUS_NONE;
  const producers = normalizeProducers(episode.producers);
  if (status === STATUS_NONE && !producers.length) {
    delete currentProject().episodes[number];
    return;
  }
  currentProject().episodes[number] = { status, producers };
}

function formatNumber(number) {
  return String(number).padStart(2, '0');
}

function statusLabel(status) {
  if (status === STATUS_DONE) return '完成';
  if (status === STATUS_PARTIAL) return '基本完成（待修改）';
  return '未开始';
}

/* ---------------------------------------------------------------- saving */

function setSaveState(saveState) {
  els.saveDot.classList.toggle('is-saving', saveState === 'saving');
  els.saveDot.classList.toggle('is-error', saveState === 'error');
  if (saveState === 'saving') {
    els.saveText.textContent = '正在保存…';
  } else if (saveState === 'error') {
    els.saveText.textContent = '保存失败，请再编辑一次';
  } else {
    els.saveText.textContent = '自动保存到本机';
  }
}

function scheduleSave() {
  dirty = true;
  pendingRevision += 1;
  setSaveState('saving');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushSave, 260);
}

async function flushSave() {
  clearTimeout(saveTimer);
  saveTimer = null;
  const revision = pendingRevision;
  const snapshot = clone(state);
  try {
    const result = await api.save(snapshot);
    if (!result || result.ok === false) throw new Error('save failed');
    if (revision === pendingRevision) {
      dirty = false;
      setSaveState('saved');
    }
  } catch (error) {
    console.error('保存失败', error);
    setSaveState('error');
  }
}

/* ---------------------------------------------------------------- render */

function sanitizeHexColor(value, fallback) {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim().toLowerCase();
  }
  return fallback;
}

function defaultRoster() {
  return DEFAULT_PRODUCER_ROSTER.map((person) => ({ ...person }));
}

function currentRoster() {
  return currentProject().producers || [];
}

function rosterNames(project = currentProject()) {
  return (project.producers || []).map((person) => person.name);
}

function producerColor(name) {
  const person = currentRoster().find((entry) => entry.name === name);
  if (person) return person.color;
  if (PRODUCER_COLORS[name]) return PRODUCER_COLORS[name];
  let hash = 0;
  for (const character of name) {
    hash = (hash * 31 + character.codePointAt(0)) >>> 0;
  }
  return FALLBACK_PRODUCER_COLORS[hash % FALLBACK_PRODUCER_COLORS.length];
}

function hexToHsl(hex) {
  const value = hex.replace('#', '');
  const r = Number.parseInt(value.slice(0, 2), 16) / 255;
  const g = Number.parseInt(value.slice(2, 4), 16) / 255;
  const b = Number.parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;
  if (delta) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return {
    h: hue,
    s: Math.min(100, Math.max(0, saturation * 100)),
    l: lightness * 100,
  };
}

function hslToHex(hue, saturation, lightness) {
  const h = ((hue % 360) + 360) % 360;
  const s = Math.min(100, Math.max(0, saturation)) / 100;
  const l = Math.min(100, Math.max(0, lightness)) / 100;
  const a = s * Math.min(l, 1 - l);
  const channel = (n) => {
    const k = (n + h / 30) % 12;
    const value = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

function producerPalette(name) {
  const base = producerColor(name);
  const hsla = hexToHsl(base);
  const saturation = Math.min(72, Math.max(42, hsla.s));
  return {
    base,
    text: hslToHex(hsla.h, saturation, 28),
    soft: hslToHex(hsla.h, Math.min(62, saturation), 92),
  };
}

function producerDot(name) {
  const dot = document.createElement('span');
  dot.className = 'producer-dot';
  dot.style.backgroundColor = producerColor(name);
  dot.setAttribute('aria-hidden', 'true');
  return dot;
}

function renderProducerText(container, episode) {
  container.replaceChildren();
  container.classList.toggle('is-pair', episode.producers.length > 1);
  if (!episode.producers.length) {
    container.textContent = '制作人';
    return;
  }
  for (const name of episode.producers) {
    const palette = producerPalette(name);
    const tag = document.createElement('span');
    tag.className = 'producer-tag';
    tag.title = name;
    tag.style.setProperty('--producer-text', palette.text);
    tag.style.setProperty('--producer-soft', palette.soft);
    const label = document.createElement('span');
    label.className = 'producer-tag-name';
    label.textContent = name;
    tag.append(producerDot(name), label);
    container.append(tag);
  }
}

function createCard(number) {
  const episode = episodeAt(number);
  const card = document.createElement('article');
  let className = 'ep-card';
  if (episode.status === STATUS_DONE) className += ' is-done';
  if (episode.status === STATUS_PARTIAL) className += ' is-partial';
  if (batchSelection.has(number)) className += ' is-selected';
  if (producerFilter && !episode.producers.includes(producerFilter)) {
    className += ' is-filtered-out';
  }
  card.className = className;
  card.dataset.ep = String(number);
  card.dataset.status = episode.status;
  card.setAttribute('role', 'listitem');

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'ep-toggle';
  toggle.innerHTML = `
    <span class="ep-top">
      <span class="ep-number-line">
        <span class="ep-kicker">EP</span>
        <span class="ep-number"></span>
        <span class="ep-state-label">待修改</span>
      </span>
    </span>
  `;
  toggle.querySelector('.ep-number').textContent = formatNumber(number);

  const statusBtn = document.createElement('button');
  statusBtn.type = 'button';
  statusBtn.className = 'ep-status';
  statusBtn.setAttribute('aria-haspopup', 'menu');
  statusBtn.setAttribute('aria-expanded', 'false');
  statusBtn.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-check"></use></svg>
    <span class="status-bang" aria-hidden="true">!</span>
  `;

  const producerBtn = document.createElement('button');
  producerBtn.type = 'button';
  producerBtn.className = 'ep-producer';
  producerBtn.setAttribute('aria-haspopup', 'dialog');
  producerBtn.setAttribute('aria-expanded', 'false');
  producerBtn.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-pen"></use></svg>
    <span class="producer-text"></span>
  `;

  card.append(toggle, statusBtn, producerBtn);
  syncCard(card, number);
  return card;
}

function syncCard(card, number) {
  if (!card) return;
  const episode = episodeAt(number);
  card.classList.toggle('is-done', episode.status === STATUS_DONE);
  card.classList.toggle('is-partial', episode.status === STATUS_PARTIAL);
  card.classList.toggle(
    'is-filtered-out',
    Boolean(producerFilter) && !episode.producers.includes(producerFilter),
  );
  card.dataset.status = episode.status;

  const toggle = card.querySelector('.ep-toggle');
  if (toggle) {
    let action = '点击标记完成';
    if (episode.status === STATUS_DONE) action = '已完成，点击取消';
    else if (episode.status === STATUS_PARTIAL) action = '基本完成，点击标记完成';
    toggle.setAttribute('aria-label', `第 ${number} 集，${action}`);
  }

  const statusBtn = card.querySelector('.ep-status');
  if (statusBtn) {
    statusBtn.setAttribute(
      'aria-label',
      `第 ${number} 集状态：${statusLabel(episode.status)}，点击修改`,
    );
    statusBtn.title = `状态：${statusLabel(episode.status)}`;
  }

  const text = card.querySelector('.producer-text');
  if (text) renderProducerText(text, episode);

  const producerBtn = card.querySelector('.ep-producer');
  if (producerBtn) {
    const names = episode.producers.length
      ? `制作人：${episode.producers.join('、')}`
      : '选择制作人';
    producerBtn.title = names;
    producerBtn.setAttribute('aria-label', `第 ${number} 集，${names}`);
    producerBtn.classList.toggle('has-producers', episode.producers.length > 0);
  }
}

function renderGrid() {
  closePopovers();
  const project = currentProject();
  const fragment = document.createDocumentFragment();
  for (let number = 1; number <= project.total; number += 1) {
    fragment.append(createCard(number));
  }
  els.grid.replaceChildren(fragment);
  els.grid.style.setProperty('--cols', String(project.columns));
  els.grid.classList.toggle('is-batch', batchMode);
  els.columnSelect.value = String(project.columns);
  if (batchMode) updateBatchUI();
  requestAnimationFrame(fitGrid);
}

function updateDateMeta() {
  const date = currentProject().date;
  els.dateMeta.textContent = formatDate(date);
  els.dateMeta.classList.toggle('is-empty', !date);
}

function updateStats() {
  const project = currentProject();
  let done = 0;
  let partial = 0;
  for (let number = 1; number <= project.total; number += 1) {
    const status = episodeAt(number).status;
    if (status === STATUS_DONE) done += 1;
    else if (status === STATUS_PARTIAL) partial += 1;
  }

  const donePercent =
    project.total > 0 ? Math.round((done / project.total) * 100) : 0;
  const touchedPercent =
    project.total > 0 ? Math.round(((done + partial) / project.total) * 100) : 0;

  els.doneNum.textContent = String(done);
  els.totalNum.textContent = String(project.total);
  els.epCountMeta.textContent = `共 ${project.total} 集`;
  els.partialWrap.hidden = partial === 0;
  els.partialMeta.textContent = `待修改 ${partial}`;
  els.progressFill.style.width = `${done === project.total ? 100 : Math.min(99, donePercent)}%`;
  els.progressPartial.style.width = `${touchedPercent}%`;
  els.percentText.textContent = `${done === project.total ? 100 : Math.min(99, donePercent)}%`;
  els.stats.classList.toggle(
    'is-complete',
    done === project.total && project.total > 0,
  );
  updateDateMeta();
  updatePanelBadge(partial);
  return { done, partial };
}

function fitGrid() {
  if (!els.boardWrap || !els.grid) return;
  const project = currentProject();
  const style = getComputedStyle(els.boardWrap);
  const padding =
    (Number.parseFloat(style.paddingTop) || 0) +
    (Number.parseFloat(style.paddingBottom) || 0);
  const available = els.boardWrap.clientHeight - padding;
  const rows = Math.max(1, Math.ceil(project.total / project.columns));
  const raw = (available - (rows - 1) * GAP) / rows;
  const rowHeight = Math.max(86, Math.min(168, Math.floor(raw)));
  els.grid.style.setProperty('--row-h', `${rowHeight}px`);
  els.grid.style.setProperty('--gap', `${GAP}px`);
  const gridWidth = els.grid.clientWidth;
  const cardWidth = (gridWidth - (project.columns - 1) * GAP) / project.columns;
  els.grid.classList.toggle('is-dense', cardWidth > 0 ? cardWidth < 118 : project.columns >= 9);
}

function animateCard(card) {
  if (!card) return;
  card.classList.remove('just-toggled');
  void card.offsetWidth;
  card.classList.add('just-toggled');
  setTimeout(() => card.classList.remove('just-toggled'), 420);
}

/* ----------------------------------------------------------------- toast */

function hideToast() {
  clearTimeout(toastTimer);
  toastTimer = null;
  activeUndo = null;
  els.toast.classList.remove('is-visible');
}

function showToast(message, undoHandler) {
  clearTimeout(toastTimer);
  activeUndo = undoHandler || null;
  els.toastText.textContent = message;
  els.toastUndo.hidden = !activeUndo;
  els.toast.classList.remove('is-visible');
  void els.toast.offsetWidth;
  els.toast.classList.add('is-visible');
  toastTimer = setTimeout(hideToast, activeUndo ? 4600 : 2600);
}

/* ------------------------------------------------------------- pin state */

function applyPinUI() {
  els.pinBtn.classList.toggle('is-on', pinned);
  els.pinBtn.setAttribute('aria-pressed', String(pinned));
  els.pinBtn.title = pinned ? '已置顶，点击取消（⌘P）' : '窗口置顶（⌘P）';
  els.pinLabel.textContent = pinned ? '置顶中' : '未置顶';
}

async function togglePin() {
  const next = !pinned;
  els.pinBtn.disabled = true;
  try {
    const value = await api.setPinned(next);
    pinned = Boolean(value);
    applyPinUI();
    showToast(pinned ? '已置顶，窗口会浮在最前面' : '已取消置顶');
  } catch (error) {
    console.error('置顶失败', error);
  } finally {
    els.pinBtn.disabled = false;
  }
}

/* --------------------------------------------------------------- popover */

function showPopover(popover, anchor) {
  popover.hidden = false;
  const margin = 10;
  const rect = anchor.getBoundingClientRect();
  const width = popover.offsetWidth;
  const height = popover.offsetHeight;
  let left = Math.min(
    window.innerWidth - width - margin,
    Math.max(margin, rect.left),
  );
  let top = rect.bottom + 8;
  if (top + height > window.innerHeight - margin) {
    top = Math.max(margin, rect.top - height - 8);
  }
  popover.style.left = `${Math.round(left)}px`;
  popover.style.top = `${Math.round(top)}px`;
  els.menuBackdrop.hidden = false;
}

function closePopovers() {
  els.projectMenu.hidden = true;
  els.moreMenu.hidden = true;
  els.statusPop.hidden = true;
  els.producerPop.hidden = true;
  els.menuBackdrop.hidden = true;
  els.projectBtn.setAttribute('aria-expanded', 'false');
  els.moreBtn.setAttribute('aria-expanded', 'false');
  document
    .querySelectorAll('.ep-status[aria-expanded="true"], .ep-producer[aria-expanded="true"]')
    .forEach((button) => button.setAttribute('aria-expanded', 'false'));
  statusTarget = null;
  producerTarget = null;
}

function openStatusPop(number, anchor) {
  closePopovers();
  statusTarget = number;
  const status = episodeAt(number).status;
  els.statusPop.querySelectorAll('[data-status]').forEach((button) => {
    button.classList.toggle('is-current', button.dataset.status === status);
  });
  anchor.setAttribute('aria-expanded', 'true');
  showPopover(els.statusPop, anchor);
}

function renderProducerOptions() {
  const episode = episodeAt(producerTarget);
  const names = [...rosterNames()];
  for (const name of episode.producers) {
    if (!names.includes(name)) names.push(name);
  }

  const fragment = document.createDocumentFragment();
  for (const name of names) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'producer-option';
    button.dataset.name = name;
    const selected = episode.producers.includes(name);
    button.classList.toggle('is-selected', selected);
    button.innerHTML = `
      <span class="producer-dot"></span>
      <span class="producer-name"></span>
      <span class="producer-check">✓</span>
    `;
    button.querySelector('.producer-dot').style.backgroundColor = producerColor(name);
    const optionName = button.querySelector('.producer-name');
    optionName.textContent = name;
    optionName.style.color = producerPalette(name).text;
    fragment.append(button);
  }
  els.producerPopList.replaceChildren(fragment);
  els.producerPopNote.textContent = `已选 ${episode.producers.length}/${MAX_PRODUCERS_PER_EPISODE}`;
}

function openProducerPop(number, anchor) {
  closePopovers();
  producerTarget = number;
  renderProducerOptions();
  anchor.setAttribute('aria-expanded', 'true');
  showPopover(els.producerPop, anchor);
}

/* ------------------------------------------------------------ producer roster */

function nextRosterColor() {
  const used = new Set(rosterDraft.map((person) => person.color.toLowerCase()));
  const free = PRODUCER_PALETTE.find((color) => !used.has(color));
  return free || PRODUCER_PALETTE[rosterDraft.length % PRODUCER_PALETTE.length];
}

function hideRosterConfirm() {
  pendingRosterSave = null;
  els.rosterConfirm.hidden = true;
}

function clearRosterNote() {
  els.rosterNote.textContent = '';
  els.rosterNote.classList.remove('is-error');
}

function renderRosterDraft() {
  const fragment = document.createDocumentFragment();
  rosterDraft.forEach((person, index) => {
    const row = document.createElement('div');
    row.className = 'roster-row';

    const color = document.createElement('input');
    color.type = 'color';
    color.className = 'roster-color';
    color.value = person.color;
    color.title = `选择 ${person.name || '这位制作人'} 的颜色`;
    color.setAttribute('aria-label', '制作人颜色');
    color.addEventListener('input', () => {
      rosterDraft[index].color = color.value;
      hideRosterConfirm();
    });

    const name = document.createElement('input');
    name.type = 'text';
    name.className = 'roster-name';
    name.value = person.name;
    name.maxLength = MAX_PRODUCER;
    name.placeholder = '制作人姓名';
    name.setAttribute('aria-label', '制作人姓名');
    name.addEventListener('input', () => {
      rosterDraft[index].name = name.value;
      hideRosterConfirm();
      clearRosterNote();
    });

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'roster-remove';
    remove.textContent = '×';
    remove.title = `删除 ${person.name || '这一行'}`;
    remove.setAttribute('aria-label', `删除 ${person.name || '这一行'}`);
    remove.addEventListener('click', () => {
      rosterDraft.splice(index, 1);
      hideRosterConfirm();
      clearRosterNote();
      renderRosterDraft();
    });

    row.append(color, name, remove);
    fragment.append(row);
  });
  els.producerRosterList.replaceChildren(fragment);
  els.rosterEmpty.hidden = rosterDraft.length > 0;
  els.rosterAdd.disabled = rosterDraft.length >= MAX_ROSTER;
  els.rosterAdd.textContent =
    rosterDraft.length >= MAX_ROSTER ? `最多 ${MAX_ROSTER} 位` : '＋ 添加制作人';
}

function openProducerRoster() {
  closePopovers();
  const project = currentProject();
  rosterDraft = project.producers.map((person) => ({
    key: `p-${rosterDraftSeq += 1}`,
    originalName: person.name,
    name: person.name,
    color: person.color,
  }));
  pendingRosterSave = null;
  els.rosterConfirm.hidden = true;
  clearRosterNote();
  renderRosterDraft();
  const first = els.producerRosterList.querySelector('.roster-name');
  openModal(els.producerModal, first || els.rosterAdd);
}

function closeProducerRoster() {
  pendingRosterSave = null;
  rosterDraft = [];
  closeModal(els.producerModal);
}

function addRosterPerson() {
  if (rosterDraft.length >= MAX_ROSTER) return;
  rosterDraft.push({
    key: `p-${rosterDraftSeq += 1}`,
    originalName: '',
    name: '',
    color: nextRosterColor(),
  });
  hideRosterConfirm();
  clearRosterNote();
  renderRosterDraft();
  const inputs = els.producerRosterList.querySelectorAll('.roster-name');
  inputs[inputs.length - 1]?.focus();
}

function readRosterDraft() {
  const names = [];
  const roster = [];
  for (const person of rosterDraft) {
    const name = person.name.trim();
    if (!name) return { error: '姓名不能为空；不需要的行可以点右侧 × 删除。' };
    if (names.includes(name)) return { error: `名单里有重复的「${name}」。` };
    names.push(name);
    roster.push({ name, color: sanitizeHexColor(person.color, nextRosterColor()) });
  }

  const oldNames = currentProject().producers.map((person) => person.name);
  const nameSet = new Set(names);
  const renameMap = {};
  for (const person of rosterDraft) {
    const original = person.originalName;
    const name = person.name.trim();
    if (!original || original === name) continue;
    if (!nameSet.has(original)) renameMap[original] = name;
  }

  const removed = oldNames.filter(
    (name) => !nameSet.has(name) && !renameMap[name],
  );

  return { roster, renameMap, removed };
}

function rosterUsage(names) {
  const wanted = new Set(names);
  let episodes = 0;
  for (const episode of Object.values(currentProject().episodes)) {
    if (episode.producers.some((name) => wanted.has(name))) episodes += 1;
  }
  return episodes;
}

function applyRosterSave(result) {
  const project = currentProject();
  const snapshot = {
    episodes: clone(project.episodes),
    producers: clone(project.producers),
  };
  const projectId = project.id;
  const removed = new Set(result.removed);
  const renameMap = new Map(Object.entries(result.renameMap));

  project.producers = result.roster;
  for (const key of Object.keys(project.episodes)) {
    const episode = project.episodes[key];
    const next = [];
    for (const name of episode.producers) {
      const mapped = renameMap.get(name) || name;
      if (removed.has(mapped) || removed.has(name)) continue;
      if (!next.includes(mapped)) next.push(mapped);
    }
    if (
      next.length !== episode.producers.length ||
      next.some((name, index) => name !== episode.producers[index])
    ) {
      if (episode.status === STATUS_NONE && next.length === 0) {
        delete project.episodes[key];
      } else {
        episode.producers = next;
      }
    }
  }

  if (producerFilter) {
    if (renameMap.has(producerFilter)) producerFilter = renameMap.get(producerFilter);
    else if (removed.has(producerFilter)) producerFilter = null;
  }
  batchProducers = batchProducers
    .map((name) => renameMap.get(name) || name)
    .filter((name, index, list) => !removed.has(name) && list.indexOf(name) === index);

  closeProducerRoster();
  closePopovers();
  renderGrid();
  updateStats();
  if (batchMode) updateBatchUI();
  applyProducerFilter();
  if (panelOpen) renderPanelContent();
  scheduleSave();
  showToast(
    '制作人名单已更新',
    () => restoreRosterSnapshot(projectId, snapshot),
  );
}

function restoreRosterSnapshot(projectId, snapshot) {
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) return;
  project.producers = clone(snapshot.producers);
  project.episodes = clone(snapshot.episodes);
  producerFilter = null;
  if (project.id === state.activeProjectId) {
    renderGrid();
    updateStats();
    if (batchMode) updateBatchUI();
    applyProducerFilter();
    if (panelOpen) renderPanelContent();
  }
  scheduleSave();
}

function saveProducerRoster(force = false) {
  clearRosterNote();
  const result = readRosterDraft();
  if (result.error) {
    els.rosterNote.textContent = result.error;
    els.rosterNote.classList.add('is-error');
    return;
  }

  if (!force && result.removed.length) {
    const usage = rosterUsage(result.removed);
    if (usage > 0) {
      pendingRosterSave = result;
      els.rosterConfirmText.textContent =
        `删除 ${result.removed.join('、')} 会同时从 ${usage} 集移除这些制作人。确定保存吗？`;
      els.rosterConfirm.hidden = false;
      return;
    }
  }

  applyRosterSave(result);
}


/* ----------------------------------------------------------------- panels */

function projectCounts(project) {
  let done = 0;
  let partial = 0;
  for (let number = 1; number <= project.total; number += 1) {
    const episode = project.episodes[String(number)];
    if (!episode) continue;
    if (episode.status === STATUS_DONE) done += 1;
    else if (episode.status === STATUS_PARTIAL) partial += 1;
  }
  return {
    done,
    partial,
    none: Math.max(0, project.total - done - partial),
  };
}

function updatePanelBadge(partial) {
  els.panelBadge.hidden = partial === 0;
  els.panelBadge.textContent = partial > 99 ? '99+' : String(partial);
  els.revisionTabCount.textContent = String(partial);
  if (panelOpen) renderPanelContent();
}

function renderRevisionList() {
  const project = currentProject();
  const fragment = document.createDocumentFragment();
  let count = 0;

  for (let number = 1; number <= project.total; number += 1) {
    const episode = episodeAt(number);
    if (episode.status !== STATUS_PARTIAL) continue;
    count += 1;

    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'revision-item';
    item.dataset.ep = String(number);

    const ep = document.createElement('span');
    ep.className = 'revision-ep';
    ep.textContent = `EP ${formatNumber(number)}`;

    const people = document.createElement('span');
    people.className = 'revision-people';
    if (episode.producers.length === 0) {
      const unassigned = document.createElement('span');
      unassigned.className = 'revision-unassigned';
      unassigned.textContent = '未分配制作人';
      people.append(unassigned);
    } else {
      for (const name of episode.producers) {
        const person = document.createElement('span');
        person.className = 'revision-person';
        const dot = producerDot(name);
        const label = document.createElement('span');
        label.textContent = name;
        label.style.color = producerPalette(name).text;
        person.append(dot, label);
        people.append(person);
      }
    }

    const jump = document.createElement('span');
    jump.className = 'revision-jump';
    jump.textContent = '定位';

    item.append(ep, people, jump);
    fragment.append(item);
  }

  els.revisionList.replaceChildren(fragment);
  els.revisionSummary.textContent = `${count} 集待修改`;
  els.revisionTabCount.textContent = String(count);
  els.revisionEmpty.hidden = count > 0;
}

function renderWorkload() {
  const project = currentProject();
  const names = [...rosterNames()];
  for (let number = 1; number <= project.total; number += 1) {
    for (const name of episodeAt(number).producers) {
      if (!names.includes(name)) names.push(name);
    }
  }

  const stats = new Map();
  for (const name of names) {
    stats.set(name, { name, total: 0, done: 0, partial: 0, none: 0 });
  }
  for (let number = 1; number <= project.total; number += 1) {
    const episode = episodeAt(number);
    for (const name of episode.producers) {
      const entry = stats.get(name);
      if (!entry) continue;
      entry.total += 1;
      if (episode.status === STATUS_DONE) entry.done += 1;
      else if (episode.status === STATUS_PARTIAL) entry.partial += 1;
      else entry.none += 1;
    }
  }

  const roster = rosterNames();
  const ordered = [
    ...roster.map((name) => stats.get(name)),
    ...names
      .filter((name) => !roster.includes(name))
      .sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'))
      .map((name) => stats.get(name)),
  ];

  const fragment = document.createDocumentFragment();
  for (const entry of ordered) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'workload-row';
    row.dataset.name = entry.name;
    row.classList.toggle('is-active', producerFilter === entry.name);
    row.setAttribute('aria-pressed', String(producerFilter === entry.name));
    row.title = `只看 ${entry.name} 负责的集数`;

    const dot = document.createElement('span');
    dot.className = 'workload-dot';
    dot.style.backgroundColor = producerColor(entry.name);

    const main = document.createElement('span');
    main.className = 'workload-main';

    const top = document.createElement('span');
    top.className = 'workload-top';
    const name = document.createElement('span');
    name.className = 'workload-name';
    name.textContent = entry.name;
    name.style.color = producerPalette(entry.name).text;
    const total = document.createElement('span');
    total.className = 'workload-total';
    total.textContent = `${entry.total} 集`;
    top.append(name, total);

    const bar = document.createElement('span');
    bar.className = 'workload-bar';
    for (const [key, value] of [
      ['done', entry.done],
      ['partial', entry.partial],
      ['none', entry.none],
    ]) {
      if (!value || !entry.total) continue;
      const seg = document.createElement('span');
      seg.className = `workload-seg ${key}`;
      seg.style.width = `${(value / entry.total) * 100}%`;
      bar.append(seg);
    }

    const meta = document.createElement('span');
    meta.className = 'workload-meta';
    const done = document.createElement('strong');
    done.textContent = `完成 ${entry.done}`;
    const partial = document.createElement('span');
    partial.textContent = `待修改 ${entry.partial}`;
    const none = document.createElement('span');
    none.textContent = `未开始 ${entry.none}`;
    meta.append(done, partial, none);

    main.append(top, bar, meta);
    row.append(dot, main);
    fragment.append(row);
  }

  els.workloadList.replaceChildren(fragment);
  els.workloadEmpty.hidden = names.length > 0;
  els.clearProducerFilter.hidden = !producerFilter;
}

function renderProjectOverview() {
  const fragment = document.createDocumentFragment();
  for (const project of state.projects) {
    const counts = projectCounts(project);
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'overview-item';
    item.dataset.projectId = project.id;
    item.classList.toggle('is-active', project.id === state.activeProjectId);

    const top = document.createElement('span');
    top.className = 'overview-top';
    const title = document.createElement('span');
    title.className = 'overview-title';
    title.textContent = project.title || '未命名项目';
    top.append(title);
    if (project.id === state.activeProjectId) {
      const badge = document.createElement('span');
      badge.className = 'overview-active';
      badge.textContent = '当前';
      top.append(badge);
    }
    const date = document.createElement('span');
    date.className = 'overview-date';
    date.textContent = formatDate(project.date);
    top.append(date);

    const meta = document.createElement('span');
    meta.className = 'overview-meta';
    const done = document.createElement('span');
    done.textContent = `${counts.done}/${project.total} 完成`;
    meta.append(done);
    if (counts.partial > 0) {
      const partial = document.createElement('span');
      partial.textContent = `${counts.partial} 待修改`;
      meta.append(partial);
    }
    const columns = document.createElement('span');
    columns.textContent = `每行 ${project.columns} 集`;
    meta.append(columns);

    const bar = document.createElement('span');
    bar.className = 'overview-bar';
    if (project.total > 0) {
      const doneFill = document.createElement('span');
      doneFill.className = 'overview-fill done';
      doneFill.style.width = `${(counts.done / project.total) * 100}%`;
      bar.append(doneFill);
      const partialFill = document.createElement('span');
      partialFill.className = 'overview-fill partial';
      partialFill.style.width = `${(counts.partial / project.total) * 100}%`;
      bar.append(partialFill);
    }

    item.append(top, meta, bar);
    fragment.append(item);
  }

  els.projectOverviewList.replaceChildren(fragment);
  els.projectOverviewCount.textContent = `${state.projects.length} 个项目`;
}

function renderScheduleTimeline() {
  const today = dateToDayNumber(todayISO());
  const dated = state.projects.filter(
    (project) => dateToDayNumber(project.startDate) !== null && dateToDayNumber(project.date) !== null,
  );

  let minDay = today;
  let maxDay = today;
  for (const project of dated) {
    minDay = Math.min(minDay, dateToDayNumber(project.startDate), dateToDayNumber(project.date));
    maxDay = Math.max(maxDay, dateToDayNumber(project.startDate), dateToDayNumber(project.date));
  }
  if (maxDay - minDay < 1) maxDay = minDay + 1;

  const fragment = document.createDocumentFragment();
  if (dated.length) {
    const scale = document.createElement('div');
    scale.className = 'timeline-scale';
    const from = document.createElement('span');
    from.textContent = formatShortDate(dayNumberToISO(minDay));
    const now = document.createElement('span');
    now.className = 'timeline-now';
    now.textContent = '今天';
    now.style.left = `${((today - minDay) / (maxDay - minDay)) * 100}%`;
    const to = document.createElement('span');
    to.textContent = formatShortDate(dayNumberToISO(maxDay));
    scale.append(from, now, to);
    fragment.append(scale);
  }

  for (const project of state.projects) {
    const counts = projectCounts(project);
    const startDay = dateToDayNumber(project.startDate);
    const endDay = dateToDayNumber(project.date);
    const hasDates = startDay !== null && endDay !== null;
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'timeline-row';
    row.classList.toggle('is-active', project.id === state.activeProjectId);
    row.dataset.projectId = project.id;
    row.title = `切换到「${project.title || '未命名项目'}」`;

    const top = document.createElement('span');
    top.className = 'timeline-top';
    const title = document.createElement('span');
    title.className = 'timeline-title';
    title.textContent = project.title || '未命名项目';
    const days = document.createElement('span');
    days.className = 'timeline-days';
    if (project.date) {
      const label = deliveryDaysLabel(project.date);
      days.textContent = label;
      days.classList.toggle('is-overdue', label.startsWith('已逾期'));
    } else {
      days.textContent = '未设置交付';
    }
    top.append(title, days);

    const track = document.createElement('span');
    track.className = 'timeline-track';
    if (hasDates) {
      const span = maxDay - minDay;
      const left = Math.max(0, Math.min(98, ((startDay - minDay) / span) * 100));
      const width = Math.max(2, Math.min(100 - left, ((endDay - startDay) / span) * 100));
      const bar = document.createElement('span');
      bar.className = 'timeline-bar';
      bar.style.left = `${left}%`;
      bar.style.width = `${width}%`;
      const fill = document.createElement('span');
      fill.className = 'timeline-fill';
      fill.style.width = `${project.total ? (counts.done / project.total) * 100 : 0}%`;
      bar.append(fill);
      track.append(bar);

      if (today >= minDay && today <= maxDay) {
        const marker = document.createElement('span');
        marker.className = 'timeline-today';
        marker.style.left = `${((today - minDay) / span) * 100}%`;
        marker.title = '今天';
        track.append(marker);
      }
    }

    const meta = document.createElement('span');
    meta.className = 'timeline-meta';
    const range = document.createElement('span');
    if (hasDates) {
      range.textContent = `${formatShortDate(project.startDate)} → ${formatShortDate(project.date)}`;
    } else if (startDay === null && endDay === null) {
      range.textContent = '未设置开工日和交付日';
    } else if (startDay === null) {
      range.textContent = '未设置开工日';
    } else {
      range.textContent = '未设置交付日';
    }
    const progress = document.createElement('span');
    const percent = project.total ? Math.round((counts.done / project.total) * 100) : 0;
    progress.textContent = `${counts.done}/${project.total} 完成 · ${percent}%`;
    meta.append(range, progress);

    row.append(top, track, meta);
    fragment.append(row);
  }

  els.scheduleTimeline.replaceChildren(fragment);
  els.scheduleEmpty.hidden = dated.length > 0;
}

function projectsOnDate(value) {
  return state.projects.filter((project) => project.date === value);
}

function renderScheduleCalendar() {
  const year = calendarCursor.getFullYear();
  const month = calendarCursor.getMonth();
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = todayISO();
  const fragment = document.createDocumentFragment();

  els.calendarMonth.textContent = formatMonthLabel(calendarCursor);

  const monthProjects = state.projects
    .filter((project) => project.date)
    .filter((project) => {
      const day = dateToDayNumber(project.date);
      if (day === null) return false;
      const date = new Date(day * 86400000);
      return date.getUTCFullYear() === year && date.getUTCMonth() === month;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  for (let index = 0; index < 42; index += 1) {
    const dayNumber = index - offset + 1;
    const inMonth = dayNumber >= 1 && dayNumber <= daysInMonth;
    const cellDate = new Date(Date.UTC(year, month, dayNumber));
    const iso = `${cellDate.getUTCFullYear()}-${String(cellDate.getUTCMonth() + 1).padStart(2, '0')}-${String(cellDate.getUTCDate()).padStart(2, '0')}`;
    const projects = inMonth ? projectsOnDate(iso) : [];
    const cell = document.createElement(projects.length ? 'button' : 'div');
    if (projects.length) {
      cell.type = 'button';
      cell.classList.add('has-delivery');
      cell.title = projects.map((project) => `${project.title || '未命名项目'} · 交付`).join('\n');
    }
    cell.className = [
      'calendar-cell',
      inMonth ? '' : 'is-outside',
      iso === today && inMonth ? 'is-today' : '',
      projects.length ? 'has-delivery' : '',
    ].filter(Boolean).join(' ');
    cell.setAttribute('role', 'gridcell');
    if (projects.length) {
      cell.dataset.date = iso;
      cell.dataset.projectId = projects[0].id;
    }

    const day = document.createElement('span');
    day.className = 'calendar-day';
    day.textContent = inMonth ? String(dayNumber) : String(cellDate.getUTCDate());
    cell.append(day);

    if (projects.length) {
      const dots = document.createElement('span');
      dots.className = 'calendar-dots';
      for (const project of projects.slice(0, 4)) {
        const counts = projectCounts(project);
        const dot = document.createElement('span');
        dot.className = 'calendar-dot';
        if (project.date < today && counts.done < project.total) dot.classList.add('is-overdue');
        else if (counts.done === project.total) dot.classList.add('is-done');
        dot.title = project.title || '未命名项目';
        dots.append(dot);
      }
      cell.append(dots);
    }

    fragment.append(cell);
  }
  els.scheduleCalendar.replaceChildren(fragment);

  const listFragment = document.createDocumentFragment();
  for (const project of monthProjects) {
    const counts = projectCounts(project);
    const overdue = project.date < today && counts.done < project.total;
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'calendar-item';
    item.classList.toggle('is-active', project.id === state.activeProjectId);
    item.classList.toggle('is-overdue', overdue);
    item.classList.toggle('is-done', counts.done === project.total);
    item.dataset.projectId = project.id;
    item.title = `切换到「${project.title || '未命名项目'}」`;

    const dot = document.createElement('span');
    dot.className = 'calendar-item-dot';
    const title = document.createElement('span');
    title.className = 'calendar-item-title';
    title.textContent = project.title || '未命名项目';
    const date = document.createElement('span');
    date.className = 'calendar-item-date';
    date.textContent = `${formatShortDate(project.date)} · ${counts.done}/${project.total}`;
    item.append(dot, title, date);
    listFragment.append(item);
  }

  if (!monthProjects.length) {
    const empty = document.createElement('div');
    empty.className = 'calendar-empty';
    empty.textContent = '本月没有项目交付。';
    listFragment.append(empty);
  }
  els.calendarList.replaceChildren(listFragment);
}

function renderSchedule() {
  const project = currentProject();
  els.startDateInput.value = project.startDate || '';
  els.scheduleDateInput.value = project.date || '';
  renderScheduleTimeline();
  renderScheduleCalendar();
}

function focusCalendarOnProject() {
  const day = dateToDayNumber(currentProject().date);
  if (day === null) return;
  const date = new Date(day * 86400000);
  calendarCursor = new Date(date.getUTCFullYear(), date.getUTCMonth(), 1);
}

function renderPanelContent() {
  if (!panelOpen) return;
  if (activePanel === 'revisions') renderRevisionList();
  else if (activePanel === 'workload') renderWorkload();
  else if (activePanel === 'projects') renderProjectOverview();
  else if (activePanel === 'schedule') renderSchedule();
}

function setPanelTab(name) {
  if (!['revisions', 'workload', 'projects', 'schedule'].includes(name)) return;
  activePanel = name;
  for (const tab of [els.tabRevisions, els.tabWorkload, els.tabProjects, els.tabSchedule]) {
    const selected = tab.dataset.panel === name;
    tab.classList.toggle('is-active', selected);
    tab.setAttribute('aria-selected', String(selected));
  }
  els.panelRevisions.hidden = name !== 'revisions';
  els.panelWorkload.hidden = name !== 'workload';
  els.panelProjects.hidden = name !== 'projects';
  els.panelSchedule.hidden = name !== 'schedule';
  if (name === 'schedule') focusCalendarOnProject();
  renderPanelContent();
}

function openSidePanel(name) {
  if (batchMode) exitBatchMode();
  closePopovers();
  panelOpen = true;
  els.sidePanel.hidden = false;
  els.panelsBtn.setAttribute('aria-expanded', 'true');
  setPanelTab(name || activePanel);
}

function closeSidePanel() {
  if (!panelOpen) return;
  panelOpen = false;
  els.sidePanel.hidden = true;
  els.panelsBtn.setAttribute('aria-expanded', 'false');
}

function toggleSidePanel() {
  if (panelOpen) closeSidePanel();
  else openSidePanel(activePanel);
}

function applyProducerFilter() {
  let count = 0;
  for (const card of els.grid.querySelectorAll('.ep-card')) {
    const number = Number(card.dataset.ep);
    const matches = !producerFilter || episodeAt(number).producers.includes(producerFilter);
    card.classList.toggle('is-filtered-out', Boolean(producerFilter) && !matches);
    if (producerFilter && matches) count += 1;
  }

  if (producerFilter) {
    els.filterBar.hidden = false;
    els.filterDot.style.backgroundColor = producerColor(producerFilter);
    els.filterName.textContent = producerFilter;
    els.filterName.style.color = producerPalette(producerFilter).text;
    els.filterCount.textContent = count > 0 ? `· ${count} 集` : '· 没有集数';
  } else {
    els.filterBar.hidden = true;
  }

  if (panelOpen && activePanel === 'workload') renderWorkload();
}

function setProducerFilter(name) {
  producerFilter = producerFilter === name ? null : name;
  applyProducerFilter();
}

function clearProducerFilter() {
  if (!producerFilter) return;
  producerFilter = null;
  applyProducerFilter();
}

function locateEpisode(number) {
  clearProducerFilter();
  closeSidePanel();
  const card = els.grid.querySelector(`.ep-card[data-ep="${number}"]`);
  if (!card) return;
  card.scrollIntoView({ block: 'center', behavior: 'smooth' });
  document
    .querySelectorAll('.ep-card.is-located')
    .forEach((item) => item.classList.remove('is-located'));
  card.classList.add('is-located');
  clearTimeout(locateTimer);
  locateTimer = setTimeout(() => card.classList.remove('is-located'), 1800);
}

/* --------------------------------------------------------------- projects */

function renderProjectList() {
  const fragment = document.createDocumentFragment();
  for (const project of state.projects) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'project-item';
    button.classList.toggle('is-active', project.id === state.activeProjectId);
    button.dataset.projectId = project.id;
    button.setAttribute('role', 'menuitem');

    const name = document.createElement('span');
    name.className = 'project-item-name';
    name.textContent = project.title || '未命名项目';

    const meta = document.createElement('span');
    meta.className = 'project-item-meta';
    meta.textContent = `${project.total} 集 · ${formatDate(project.date)}`;

    const check = document.createElement('span');
    check.className = 'project-check';
    check.textContent = '✓';

    button.append(name, meta, check);
    fragment.append(button);
  }
  els.projectList.replaceChildren(fragment);
  els.projectCount.textContent = `${state.projects.length} 个`;
  els.deleteProjectBtn.disabled = state.projects.length <= 1;
  els.projectBtn.title = `切换项目（共 ${state.projects.length} 个）`;
}

function openProjectMenu() {
  closePopovers();
  closeSidePanel();
  renderProjectList();
  els.projectMenu.hidden = false;
  els.menuBackdrop.hidden = false;
  els.projectBtn.setAttribute('aria-expanded', 'true');
}

function openMoreMenu() {
  closePopovers();
  closeSidePanel();
  els.moreMenu.hidden = false;
  els.menuBackdrop.hidden = false;
  els.moreBtn.setAttribute('aria-expanded', 'true');
}

function syncProjectUI() {
  const project = currentProject();
  els.titleInput.value = project.title;
  els.totalInput.value = String(project.total);
  els.columnSelect.value = String(project.columns);
  els.dateInput.value = project.date;
  els.startDateInput.value = project.startDate || '';
  els.scheduleDateInput.value = project.date;
  els.grid.style.setProperty('--cols', String(project.columns));
  renderGrid();
  updateStats();
  updateDateMeta();
}

function switchProject(id, keepPanel = false) {
  if (!state.projects.some((project) => project.id === id)) return;
  closePopovers();
  exitBatchMode();
  clearProducerFilter();
  if (!keepPanel) closeSidePanel();
  if (id === state.activeProjectId) {
    if (keepPanel && panelOpen) renderPanelContent();
    return;
  }
  state.activeProjectId = id;
  syncProjectUI();
  scheduleSave();
  if (keepPanel && panelOpen) {
    if (activePanel === 'schedule') focusCalendarOnProject();
    renderPanelContent();
  }
  const project = currentProject();
  showToast(`已切换到「${project.title || '未命名项目'}」`);
}

function openProjectModal() {
  closePopovers();
  const project = currentProject();
  els.newProjectTitle.value = '';
  const today = todayISO();
  els.newProjectStartDate.value = today;
  els.newProjectDate.value = today;
  els.newProjectTotal.value = String(project.total);
  els.newProjectColumns.value = String(project.columns);
  openModal(els.projectModal, els.newProjectTitle);
}

function submitProject(event) {
  event.preventDefault();
  if (state.projects.length >= MAX_PROJECTS) {
    showToast(`最多 ${MAX_PROJECTS} 个项目`);
    return;
  }
  const title = els.newProjectTitle.value.trim() || '未命名项目';
  const project = createProject({
    title,
    startDate: sanitizeDateValue(els.newProjectStartDate.value),
    date: sanitizeDateValue(els.newProjectDate.value),
    total: els.newProjectTotal.value,
    columns: els.newProjectColumns.value,
  });
  state.projects.push(project);
  state.activeProjectId = project.id;
  closeModal(els.projectModal);
  exitBatchMode();
  clearProducerFilter();
  closeSidePanel();
  syncProjectUI();
  scheduleSave();
  showToast(`已创建「${title}」`);
}

function openDeleteModal() {
  closePopovers();
  if (state.projects.length <= 1) {
    showToast('至少保留一个项目');
    return;
  }
  const project = currentProject();
  const title = project.title || '未命名项目';
  els.deleteTitle.textContent = `删除「${title}」？`;
  els.deleteDesc.textContent = '项目里的集数、状态、制作人和日期都会删除，且无法撤销。';
  openModal(els.deleteModal, els.cancelDelete);
}

function confirmDeleteProject() {
  if (state.projects.length <= 1) {
    closeModal(els.deleteModal);
    return;
  }
  const removed = currentProject();
  const name = removed.title || '未命名项目';
  state.projects = state.projects.filter((project) => project.id !== removed.id);
  state.activeProjectId = state.projects[0].id;
  closeModal(els.deleteModal);
  exitBatchMode();
  clearProducerFilter();
  closeSidePanel();
  syncProjectUI();
  scheduleSave();
  showToast(`已删除「${name}」`);
}

function renameCurrentProject() {
  closePopovers();
  els.titleInput.focus();
  els.titleInput.select();
}

/* ----------------------------------------------------------------- batch */

function renderBatchChips() {
  const producerFragment = document.createDocumentFragment();
  const names = rosterNames();
  if (!names.length) {
    const empty = document.createElement('span');
    empty.className = 'batch-empty';
    empty.textContent = '名单为空';
    producerFragment.append(empty);
  }
  for (const name of names) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip producer-chip';
    button.dataset.name = name;
    const label = document.createElement('span');
    label.className = 'chip-label';
    label.textContent = name;
    button.append(producerDot(name), label);
    button.classList.toggle('is-selected', batchProducers.includes(name));
    producerFragment.append(button);
  }
  els.batchProducerChips.replaceChildren(producerFragment);

  const statuses = [
    [STATUS_NONE, '未开始'],
    [STATUS_DONE, '完成'],
    [STATUS_PARTIAL, '基本完成'],
  ];
  const statusFragment = document.createDocumentFragment();
  for (const [value, label] of statuses) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `chip status-chip ${value}`;
    button.dataset.value = value;
    button.textContent = label;
    button.classList.toggle('is-selected', batchStatus === value);
    statusFragment.append(button);
  }
  els.batchStatusChips.replaceChildren(statusFragment);
}

function updateBatchUI() {
  if (!batchMode) return;
  els.batchCount.textContent = String(batchSelection.size);
  const allSelected =
    currentProject().total > 0 && batchSelection.size >= currentProject().total;
  els.batchSelectAll.textContent = allSelected ? '取消全选' : '全选';
  els.batchProducerCount.textContent = `${batchProducers.length}/${MAX_PRODUCERS_PER_EPISODE}`;
  els.batchApply.disabled =
    batchSelection.size === 0 ||
    (batchProducers.length === 0 && batchStatus === null);
  renderBatchChips();

  els.grid.querySelectorAll('.ep-card').forEach((card) => {
    card.classList.toggle(
      'is-selected',
      batchSelection.has(Number(card.dataset.ep)),
    );
  });
}

function enterBatchMode() {
  if (batchMode) return;
  closePopovers();
  closeSidePanel();
  clearProducerFilter();
  hideToast();
  batchMode = true;
  batchSelection = new Set();
  batchProducers = [];
  batchStatus = null;
  document.body.classList.add('batch-mode');
  els.grid.classList.add('is-batch');
  els.batchBar.hidden = false;
  els.batchBtn.classList.add('is-active');
  els.batchBtn.setAttribute('aria-pressed', 'true');
  updateBatchUI();
  showToast('点击集数选择，再在下方统一设置');
}

function exitBatchMode() {
  if (!batchMode) return;
  batchMode = false;
  batchSelection = new Set();
  batchProducers = [];
  batchStatus = null;
  document.body.classList.remove('batch-mode');
  els.grid.classList.remove('is-batch');
  els.batchBar.hidden = true;
  els.batchBtn.classList.remove('is-active');
  els.batchBtn.setAttribute('aria-pressed', 'false');
  els.grid.querySelectorAll('.ep-card.is-selected').forEach((card) => {
    card.classList.remove('is-selected');
  });
  hideToast();
}

function toggleBatchSelection(number) {
  if (batchSelection.has(number)) batchSelection.delete(number);
  else batchSelection.add(number);
  updateBatchUI();
}

function applyBatch() {
  if (!batchMode) return;
  if (!batchSelection.size) {
    showToast('先选择要修改的集数');
    return;
  }
  if (!batchProducers.length && batchStatus === null) {
    showToast('先选择制作人或状态');
    return;
  }

  const project = currentProject();
  const snapshot = clone(project.episodes);
  const projectId = project.id;
  let changed = 0;

  for (const number of batchSelection) {
    const before = project.episodes[number] || { status: STATUS_NONE, producers: [] };
    const next = {
      status: batchStatus !== null ? batchStatus : before.status,
      producers: batchProducers.length ? [...batchProducers] : [...before.producers],
    };
    if (
      next.status === before.status &&
      next.producers.join('|') === before.producers.join('|')
    ) {
      continue;
    }
    const currentStatus = next.status;
    const producers = normalizeProducers(next.producers);
    if (currentStatus === STATUS_NONE && !producers.length) {
      delete project.episodes[number];
    } else {
      project.episodes[number] = { status: currentStatus, producers };
    }
    changed += 1;
  }

  exitBatchMode();
  renderGrid();
  updateStats();
  scheduleSave();

  if (!changed) {
    showToast('所选集数没有变化');
    return;
  }
  showToast(`已更新 ${changed} 集`, restoreSnapshot(projectId, snapshot));
}

/* ---------------------------------------------------------------- editing */

function commitTotal(raw) {
  let next = Math.round(Number(raw));
  if (!Number.isFinite(next)) {
    els.totalInput.value = String(currentProject().total);
    return;
  }
  let note = '';
  if (next < MIN_TOTAL) {
    next = MIN_TOTAL;
    note = '最少 1 集';
  }
  if (next > MAX_TOTAL) {
    next = MAX_TOTAL;
    note = `最多 ${MAX_TOTAL} 集`;
  }
  els.totalInput.value = String(next);
  if (next === currentProject().total) {
    if (note) showToast(note);
    return;
  }
  currentProject().total = next;
  if (batchMode) {
    for (const number of [...batchSelection]) {
      if (number > next) batchSelection.delete(number);
    }
    updateBatchUI();
  }
  renderGrid();
  updateStats();
  scheduleSave();
  if (note) showToast(note);
}

function restoreSnapshot(projectId, snapshot) {
  return () => {
    const project = state.projects.find((item) => item.id === projectId);
    if (!project) return;
    project.episodes = clone(snapshot);
    if (state.activeProjectId === projectId) {
      renderGrid();
      updateStats();
    }
    scheduleSave();
  };
}

function changeStatus(number, nextStatus) {
  const project = currentProject();
  const before = episodeAt(number);
  if (before.status === nextStatus) return;
  const snapshot = clone(project.episodes);
  const after = { ...before, status: nextStatus };
  writeEpisode(number, after);

  const card = els.grid.querySelector(`.ep-card[data-ep="${number}"]`);
  syncCard(card, number);
  const { done } = updateStats();
  scheduleSave();
  animateCard(card);

  let message = '';
  if (nextStatus === STATUS_DONE) {
    message =
      before.status === STATUS_PARTIAL
        ? `第 ${number} 集已转为完成`
        : `第 ${number} 集已完成`;
    if (done === project.total) message = `全部 ${project.total} 集都完成了`;
  } else if (nextStatus === STATUS_PARTIAL) {
    message = `第 ${number} 集标记为基本完成，待修改`;
  } else {
    message = `第 ${number} 集已取消完成`;
  }

  showToast(message, restoreSnapshot(project.id, snapshot));
}

function toggleEpisode(number) {
  const status = episodeAt(number).status;
  changeStatus(number, status === STATUS_DONE ? STATUS_NONE : STATUS_DONE);
}

function toggleProducerName(number, name) {
  const episode = episodeAt(number);
  const producers = [...episode.producers];
  const index = producers.indexOf(name);
  if (index >= 0) {
    producers.splice(index, 1);
  } else {
    if (producers.length >= MAX_PRODUCERS_PER_EPISODE) {
      showToast('每集最多同时选择两位制作人');
      return;
    }
    producers.push(name);
  }
  writeEpisode(number, { ...episode, producers });
  syncCard(els.grid.querySelector(`.ep-card[data-ep="${number}"]`), number);
  updateStats();
  scheduleSave();
  if (producerFilter) applyProducerFilter();
  if (producerTarget === number) renderProducerOptions();
}

function clearProducersFor(number) {
  const episode = episodeAt(number);
  if (!episode.producers.length) return;
  writeEpisode(number, { ...episode, producers: [] });
  syncCard(els.grid.querySelector(`.ep-card[data-ep="${number}"]`), number);
  updateStats();
  scheduleSave();
  if (producerFilter) applyProducerFilter();
  if (producerTarget === number) renderProducerOptions();
}

function snapshotEpisodes() {
  return clone(currentProject().episodes);
}

function setAllStatus(status) {
  const project = currentProject();
  const snapshot = clone(project.episodes);
  const projectId = project.id;
  let changed = 0;
  for (let number = 1; number <= project.total; number += 1) {
    const episode = episodeAt(number);
    if (episode.status === status) continue;
    writeEpisode(number, { ...episode, status });
    changed += 1;
  }
  if (!changed) {
    showToast(
      status === STATUS_DONE
        ? '全部剧集都已经完成'
        : status === STATUS_PARTIAL
          ? '全部剧集都已经标记为基本完成'
          : '全部剧集都已经是未开始',
    );
    return;
  }
  renderGrid();
  updateStats();
  scheduleSave();
  const message =
    status === STATUS_DONE
      ? '已全部标记为完成'
      : status === STATUS_PARTIAL
        ? '已全部标记为基本完成'
        : '已全部设为未开始';
  showToast(message, restoreSnapshot(projectId, snapshot));
}

function clearAllProducers() {
  const project = currentProject();
  const snapshot = clone(project.episodes);
  const projectId = project.id;
  let changed = 0;
  for (let number = 1; number <= project.total; number += 1) {
    const episode = episodeAt(number);
    if (!episode.producers.length) continue;
    writeEpisode(number, { ...episode, producers: [] });
    changed += 1;
  }
  if (!changed) {
    showToast('还没有填写制作人');
    return;
  }
  renderGrid();
  updateStats();
  scheduleSave();
  showToast('已清空制作人', restoreSnapshot(projectId, snapshot));
}

/* ----------------------------------------------------------------- modals */

function visibleModal() {
  return [els.resetModal, els.producerModal, els.projectModal, els.deleteModal].find(
    (modal) => !modal.hidden,
  );
}

function openModal(modal, focusTarget) {
  closePopovers();
  modalFocusTarget = document.activeElement;
  modal.hidden = false;
  requestAnimationFrame(() => {
    try {
      focusTarget.focus();
      if (typeof focusTarget.select === 'function') focusTarget.select();
    } catch {
      /* best effort */
    }
  });
}

function closeModal(modal) {
  modal.hidden = true;
  const target = modalFocusTarget;
  modalFocusTarget = null;
  if (target && document.contains(target)) {
    try {
      target.focus();
    } catch {
      /* best effort */
    }
  }
}

function openResetModal(kind = 'reset') {
  pendingConfirmKind = kind;
  const copy = kind === 'statuses'
    ? {
      title: '清除所有完成状态？',
      desc: '所有集数会回到「未开始」，制作人姓名会保留。清除后仍可撤销一次。',
      label: '清除状态',
    }
    : kind === 'producers'
      ? {
        title: '清空所有制作人？',
        desc: '所有集数的制作人姓名会被清空，完成状态会保留。清空后仍可撤销一次。',
        label: '清空名单',
      }
      : {
        title: '删除当前项目进度？',
        desc: '所有集数的完成状态和制作人姓名都会被删除。删除后仍可在几秒内撤销一次。',
        label: '删除',
      };
  els.resetTitle.textContent = copy.title;
  els.resetDesc.textContent = copy.desc;
  els.confirmReset.textContent = copy.label;
  openModal(els.resetModal, els.cancelReset);
}

function closeResetModal() {
  closeModal(els.resetModal);
  pendingConfirmKind = 'reset';
}

function confirmReset() {
  const kind = pendingConfirmKind;
  closeResetModal();
  if (kind === 'statuses') {
    setAllStatus(STATUS_NONE);
    return;
  }
  if (kind === 'producers') {
    clearAllProducers();
    return;
  }
  const project = currentProject();
  const snapshot = clone(project.episodes);
  const projectId = project.id;
  project.episodes = {};
  renderGrid();
  updateStats();
  scheduleSave();
  showToast('已删除当前项目进度', restoreSnapshot(projectId, snapshot));
}

/* ------------------------------------------------------------------ init */

function bindEvents() {
  els.titleInput.addEventListener('input', () => {
    currentProject().title = els.titleInput.value.slice(0, MAX_TITLE);
    scheduleSave();
    if (panelOpen && activePanel === 'projects') renderProjectOverview();
    if (panelOpen && activePanel === 'schedule') renderScheduleTimeline();
  });

  els.dateInput.addEventListener('change', () => {
    const value = sanitizeDateValue(els.dateInput.value);
    els.dateInput.value = value;
    els.scheduleDateInput.value = value;
    currentProject().date = value;
    updateDateMeta();
    scheduleSave();
    if (panelOpen && activePanel === 'projects') renderProjectOverview();
    if (panelOpen && activePanel === 'schedule') {
      focusCalendarOnProject();
      renderScheduleTimeline();
      renderScheduleCalendar();
    }
  });

  els.startDateInput.addEventListener('change', () => {
    const value = sanitizeDateValue(els.startDateInput.value);
    els.startDateInput.value = value;
    currentProject().startDate = value;
    scheduleSave();
    if (panelOpen && activePanel === 'schedule') renderScheduleTimeline();
  });

  els.scheduleDateInput.addEventListener('change', () => {
    const value = sanitizeDateValue(els.scheduleDateInput.value);
    els.scheduleDateInput.value = value;
    els.dateInput.value = value;
    currentProject().date = value;
    updateDateMeta();
    scheduleSave();
    if (panelOpen && activePanel === 'schedule') {
      focusCalendarOnProject();
      renderScheduleTimeline();
      renderScheduleCalendar();
    }
  });

  els.totalInput.addEventListener('change', () => commitTotal(els.totalInput.value));
  els.totalInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      els.totalInput.blur();
    } else if (event.key === 'Escape') {
      els.totalInput.value = String(currentProject().total);
      els.totalInput.blur();
    }
  });
  els.minusBtn.addEventListener('click', () => commitTotal(currentProject().total - 1));
  els.plusBtn.addEventListener('click', () => commitTotal(currentProject().total + 1));

  els.columnSelect.addEventListener('change', () => {
    currentProject().columns = clampInt(
      els.columnSelect.value,
      MIN_COLUMNS,
      MAX_COLUMNS,
      7,
    );
    els.grid.style.setProperty('--cols', String(currentProject().columns));
    fitGrid();
    scheduleSave();
  });

  els.grid.addEventListener('click', (event) => {
    const card = event.target.closest('.ep-card');
    if (!card) return;
    const number = Number(card.dataset.ep);
    if (!Number.isInteger(number)) return;

    if (batchMode) {
      toggleBatchSelection(number);
      return;
    }

    if (event.target.closest('.ep-status')) {
      openStatusPop(number, card.querySelector('.ep-status'));
      return;
    }
    if (event.target.closest('.ep-producer')) {
      openProducerPop(number, card.querySelector('.ep-producer'));
      return;
    }
    if (event.target.closest('.ep-toggle')) {
      toggleEpisode(number);
    }
  });

  els.projectBtn.addEventListener('click', () => {
    if (els.projectMenu.hidden) openProjectMenu();
    else closePopovers();
  });

  els.projectList.addEventListener('click', (event) => {
    const item = event.target.closest('.project-item');
    if (!item) return;
    switchProject(item.dataset.projectId);
  });

  els.projectMenu.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'new-project') {
      openProjectModal();
    } else if (action === 'rename-project') {
      renameCurrentProject();
    } else if (action === 'delete-project') {
      openDeleteModal();
    }
  });

  els.panelsBtn.addEventListener('click', toggleSidePanel);
  els.closeSidePanel.addEventListener('click', closeSidePanel);
  for (const tab of [els.tabRevisions, els.tabWorkload, els.tabProjects, els.tabSchedule]) {
    tab.addEventListener('click', () => setPanelTab(tab.dataset.panel));
  }

  els.revisionList.addEventListener('click', (event) => {
    const item = event.target.closest('.revision-item');
    if (!item) return;
    locateEpisode(Number(item.dataset.ep));
  });

  els.workloadList.addEventListener('click', (event) => {
    const row = event.target.closest('.workload-row');
    if (!row) return;
    setProducerFilter(row.dataset.name);
  });
  els.clearProducerFilter.addEventListener('click', clearProducerFilter);
  els.clearFilterBtn.addEventListener('click', clearProducerFilter);

  els.projectOverviewList.addEventListener('click', (event) => {
    const item = event.target.closest('.overview-item');
    if (!item) return;
    switchProject(item.dataset.projectId);
  });
  els.overviewNewProject.addEventListener('click', () => {
    closeSidePanel();
    openProjectModal();
  });

  els.scheduleTimeline.addEventListener('click', (event) => {
    const row = event.target.closest('.timeline-row');
    if (!row) return;
    switchProject(row.dataset.projectId, true);
  });

  els.scheduleCalendar.addEventListener('click', (event) => {
    const cell = event.target.closest('.calendar-cell.has-delivery');
    if (!cell) return;
    const projects = projectsOnDate(cell.dataset.date);
    if (!projects.length) return;
    const target = projects.find((project) => project.id !== state.activeProjectId) || projects[0];
    switchProject(target.id, true);
  });

  els.calendarList.addEventListener('click', (event) => {
    const item = event.target.closest('.calendar-item');
    if (!item) return;
    switchProject(item.dataset.projectId, true);
  });

  els.calendarPrev.addEventListener('click', () => {
    calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1);
    renderScheduleCalendar();
  });
  els.calendarNext.addEventListener('click', () => {
    calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1);
    renderScheduleCalendar();
  });
  els.calendarToday.addEventListener('click', () => {
    const now = new Date();
    calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
    renderScheduleCalendar();
  });

  els.pinBtn.addEventListener('click', togglePin);
  els.moreBtn.addEventListener('click', () => {
    if (els.moreMenu.hidden) openMoreMenu();
    else closePopovers();
  });

  els.moreMenu.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    closePopovers();
    if (action === 'complete-all') setAllStatus(STATUS_DONE);
    else if (action === 'partial-all') setAllStatus(STATUS_PARTIAL);
    else if (action === 'clear-all') openResetModal('statuses');
    else if (action === 'clear-producers') openResetModal('producers');
    else if (action === 'reset-size') {
      await api.resetWindowSize();
      showToast('窗口已恢复默认大小');
    }
  });

  els.batchBtn.addEventListener('click', () => {
    if (batchMode) exitBatchMode();
    else enterBatchMode();
  });
  els.batchExit.addEventListener('click', exitBatchMode);
  els.batchSelectAll.addEventListener('click', () => {
    const total = currentProject().total;
    if (batchSelection.size >= total) batchSelection.clear();
    else {
      batchSelection = new Set();
      for (let number = 1; number <= total; number += 1) {
        batchSelection.add(number);
      }
    }
    updateBatchUI();
  });
  els.batchProducerChips.addEventListener('click', (event) => {
    const button = event.target.closest('.producer-chip');
    if (!button) return;
    const name = button.dataset.name;
    const index = batchProducers.indexOf(name);
    if (index >= 0) {
      batchProducers.splice(index, 1);
    } else {
      if (batchProducers.length >= MAX_PRODUCERS_PER_EPISODE) {
        showToast('每集最多同时选择两位制作人');
        return;
      }
      batchProducers.push(name);
    }
    updateBatchUI();
  });
  els.batchStatusChips.addEventListener('click', (event) => {
    const button = event.target.closest('.status-chip');
    if (!button) return;
    const value = button.dataset.value;
    batchStatus = batchStatus === value ? null : value;
    updateBatchUI();
  });
  els.batchApply.addEventListener('click', applyBatch);

  els.statusPop.addEventListener('click', (event) => {
    const button = event.target.closest('[data-status]');
    if (!button || statusTarget === null) return;
    const number = statusTarget;
    closePopovers();
    changeStatus(number, button.dataset.status);
  });

  els.producerPopList.addEventListener('click', (event) => {
    const button = event.target.closest('.producer-option');
    if (!button || producerTarget === null) return;
    toggleProducerName(producerTarget, button.dataset.name);
  });
  els.producerClear.addEventListener('click', () => {
    if (producerTarget !== null) clearProducersFor(producerTarget);
  });
  els.producerManage.addEventListener('click', openProducerRoster);
  els.producerDone.addEventListener('click', closePopovers);
  els.manageProducersBtn.addEventListener('click', openProducerRoster);

  els.rosterAdd.addEventListener('click', addRosterPerson);
  els.cancelProducerModal.addEventListener('click', closeProducerRoster);
  els.saveProducerModal.addEventListener('click', () => saveProducerRoster(false));
  els.rosterConfirmBack.addEventListener('click', () => {
    pendingRosterSave = null;
    els.rosterConfirm.hidden = true;
  });
  els.rosterConfirmProceed.addEventListener('click', () => {
    if (pendingRosterSave) {
      const result = pendingRosterSave;
      pendingRosterSave = null;
      applyRosterSave(result);
    } else {
      saveProducerRoster(true);
    }
  });
  els.producerModal.addEventListener('click', (event) => {
    if (event.target === els.producerModal) closeProducerRoster();
  });

  els.menuBackdrop.addEventListener('click', closePopovers);
  els.resetBtn.addEventListener('click', () => openResetModal('reset'));
  els.cancelReset.addEventListener('click', closeResetModal);
  els.confirmReset.addEventListener('click', confirmReset);
  els.resetModal.addEventListener('click', (event) => {
    if (event.target === els.resetModal) closeResetModal();
  });

  els.projectForm.addEventListener('submit', submitProject);
  els.cancelProject.addEventListener('click', () => closeModal(els.projectModal));
  els.projectModal.addEventListener('click', (event) => {
    if (event.target === els.projectModal) closeModal(els.projectModal);
  });

  els.cancelDelete.addEventListener('click', () => closeModal(els.deleteModal));
  els.confirmDelete.addEventListener('click', confirmDeleteProject);
  els.deleteModal.addEventListener('click', (event) => {
    if (event.target === els.deleteModal) closeModal(els.deleteModal);
  });

  els.toastUndo.addEventListener('click', () => {
    const action = activeUndo;
    hideToast();
    if (!action) return;
    action();
    showToast('已撤销');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const modal = visibleModal();
    if (modal) {
      if (modal === els.resetModal) closeResetModal();
      else if (modal === els.producerModal) closeProducerRoster();
      else closeModal(modal);
      return;
    }
    if (!els.menuBackdrop.hidden) {
      closePopovers();
      return;
    }
    if (panelOpen) {
      closeSidePanel();
      return;
    }
    if (batchMode) exitBatchMode();
  });

  window.addEventListener('resize', () => {
    cancelAnimationFrame(fitFrame);
    fitFrame = requestAnimationFrame(fitGrid);
  });

  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(fitFrame);
      fitFrame = requestAnimationFrame(fitGrid);
    });
    observer.observe(els.boardWrap);
  }

  window.addEventListener('beforeunload', () => {
    if (!dirty) return;
    try {
      api.saveSync(state);
    } catch (error) {
      console.error('退出前保存失败', error);
    }
  });

  api.onPinChanged((value) => {
    pinned = Boolean(value);
    applyPinUI();
  });
}

async function init() {
  try {
    const data = await api.load();
    if (data && data.board) state = normalizeState(data.board);
    else state = createDefaultState();
    pinned = data ? Boolean(data.pinned) : true;
  } catch (error) {
    console.error('读取数据失败', error);
    state = createDefaultState();
  }

  applyPinUI();
  bindEvents();
  syncProjectUI();

  if (!state.onboarded) {
    state.onboarded = true;
    scheduleSave();
    setTimeout(
      () => showToast('点击卡片切换完成，右上角可设「基本完成」'),
      650,
    );
  }
}

init();
