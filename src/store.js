'use strict';

const fs = require('node:fs');
const path = require('node:path');

const MAX_EPISODES = 200;
const MAX_TITLE = 60;
const MAX_PRODUCER = 40;
const MAX_ROSTER = 30;
const MAX_PROJECTS = 100;
const MIN_COLUMNS = 3;
const MAX_COLUMNS = 10;

const DEFAULT_PRODUCER_ROSTER = [
  { name: '肖维', color: '#2f7d5b' },
  { name: '张梦军', color: '#4a74a8' },
  { name: '石鑫宇', color: '#c18035' },
  { name: '周子恒', color: '#7b5aa8' },
  { name: '徐紫珊', color: '#b85b74' },
];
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

function clampInt(value, min, max, fallback) {
  const number = Math.round(Number(value));
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function clampText(value, max) {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

function sanitizeDate(value) {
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

function sanitizeProducers(raw) {
  const source = Array.isArray(raw.producers)
    ? raw.producers
    : typeof raw.producer === 'string'
      ? [raw.producer]
      : [];
  const producers = [];
  for (const value of source) {
    const name = clampText(value, MAX_PRODUCER).trim();
    if (!name || producers.includes(name)) continue;
    producers.push(name);
    if (producers.length === 2) break;
  }
  return producers;
}

function sanitizeColor(value, fallback) {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim().toLowerCase();
  }
  return fallback;
}

function sanitizeRoster(raw, episodeNames) {
  const source = Array.isArray(raw) ? raw : DEFAULT_PRODUCER_ROSTER;
  const roster = [];
  const seen = new Set();
  for (const item of source) {
    const name = clampText(
      typeof item === 'string' ? item : item && item.name,
      MAX_PRODUCER,
    ).trim();
    if (!name || seen.has(name)) continue;
    const fallback =
      PRODUCER_PALETTE[roster.length % PRODUCER_PALETTE.length] || '#5b7f86';
    const color = sanitizeColor(
      item && typeof item === 'object' ? item.color : '',
      fallback,
    );
    seen.add(name);
    roster.push({ name, color });
    if (roster.length === MAX_ROSTER) break;
  }
  for (const name of episodeNames || []) {
    if (seen.has(name)) continue;
    if (roster.length === MAX_ROSTER) break;
    const fallback =
      PRODUCER_PALETTE[roster.length % PRODUCER_PALETTE.length] || '#5b7f86';
    seen.add(name);
    roster.push({ name, color: fallback });
  }
  return roster;
}

/**
 * Each episode keeps a status and up to two producer names. Data is retained
 * for episodes above the current visible total, so lowering the count never
 * silently destroys work.
 */
function sanitizeEpisodes(input) {
  const episodes = {};
  if (!input || typeof input !== 'object') return episodes;

  for (const key of Object.keys(input)) {
    const number = Number(key);
    if (!Number.isInteger(number) || number < 1 || number > MAX_EPISODES) continue;
    const raw = input[key];
    if (!raw || typeof raw !== 'object') continue;

    let status = 'none';
    if (raw.status === 'done' || raw.status === 'partial') status = raw.status;
    else if (raw.done === true) status = 'done';

    const producers = sanitizeProducers(raw);
    if (status !== 'none' || producers.length) {
      episodes[number] = { status, producers };
    }
  }
  return episodes;
}

function sanitizeProject(input, index, usedIds) {
  const source = input && typeof input === 'object' ? input : {};
  let id =
    typeof source.id === 'string'
      ? source.id.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64)
      : '';
  if (!id) id = `project-${index + 1}`;
  if (usedIds.has(id)) {
    let suffix = 2;
    while (usedIds.has(`${id}-${suffix}`)) suffix += 1;
    id = `${id}-${suffix}`;
  }
  usedIds.add(id);

  const episodes = sanitizeEpisodes(source.episodes);
  const episodeNames = [];
  for (const episode of Object.values(episodes)) {
    for (const name of episode.producers) {
      if (!episodeNames.includes(name)) episodeNames.push(name);
    }
  }

  return {
    id,
    title: clampText(source.title, MAX_TITLE),
    startDate: sanitizeDate(source.startDate),
    date: sanitizeDate(source.date),
    total: clampInt(source.total, 1, MAX_EPISODES, 24),
    columns: clampInt(source.columns, MIN_COLUMNS, MAX_COLUMNS, 7),
    producers: sanitizeRoster(source.producers, episodeNames),
    episodes,
  };
}

function sanitizeBoard(input) {
  const source = input && typeof input === 'object' ? input : {};
  const usedIds = new Set();
  let projects = [];

  if (Array.isArray(source.projects)) {
    source.projects.slice(0, MAX_PROJECTS).forEach((project, index) => {
      projects.push(sanitizeProject(project, index, usedIds));
    });
  }

  // Migration path from the original single-board file.
  if (!projects.length) {
    projects = [sanitizeProject(source, 0, usedIds)];
  }

  let activeProjectId =
    typeof source.activeProjectId === 'string' ? source.activeProjectId : '';
  if (!projects.some((project) => project.id === activeProjectId)) {
    activeProjectId = projects[0].id;
  }

  return {
    version: 2,
    activeProjectId,
    projects,
    onboarded: source.onboarded === true,
  };
}

function sanitizeWindowState(input) {
  const clean = {};
  if (!input || typeof input !== 'object') return clean;
  for (const key of ['x', 'y', 'width', 'height']) {
    if (Number.isFinite(input[key])) clean[key] = Math.round(input[key]);
  }
  if (typeof input.alwaysOnTop === 'boolean') clean.alwaysOnTop = input.alwaysOnTop;
  return clean;
}

class Store {
  constructor(directory) {
    this.directory = directory;
    this.boardFile = path.join(directory, 'board.json');
    this.windowFile = path.join(directory, 'window.json');
  }

  ensureDirectory() {
    fs.mkdirSync(this.directory, { recursive: true });
  }

  readJson(file) {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return null;
      // Keep a damaged file instead of silently discarding the user's data.
      try {
        fs.copyFileSync(file, `${file}.corrupt-${Date.now()}`);
      } catch {
        /* best effort */
      }
      return null;
    }
  }

  writeJson(file, data) {
    this.ensureDirectory();
    const temp = `${file}.tmp-${process.pid}`;
    fs.writeFileSync(temp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(temp, file);
  }

  loadBoard() {
    const raw = this.readJson(this.boardFile);
    if (!raw) return null;
    try {
      return sanitizeBoard(raw);
    } catch {
      return null;
    }
  }

  saveBoard(raw) {
    const data = sanitizeBoard(raw);
    this.writeJson(this.boardFile, data);
    return { ok: true, savedAt: new Date().toISOString() };
  }

  loadWindowState() {
    return sanitizeWindowState(this.readJson(this.windowFile));
  }

  saveWindowState(raw) {
    this.writeJson(this.windowFile, sanitizeWindowState(raw));
  }
}

module.exports = {
  Store,
  sanitizeBoard,
  sanitizeWindowState,
  MAX_EPISODES,
  MAX_TITLE,
  MAX_PRODUCER,
  MAX_PROJECTS,
  MIN_COLUMNS,
  MAX_COLUMNS,
};
