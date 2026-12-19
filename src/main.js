'use strict';

const { app, BrowserWindow, ipcMain, Menu, nativeImage, screen } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { Store } = require('./store');

const APP_NAME = '剧集进度板';
const APP_VERSION = '1.0.0';
const IS_MAC = process.platform === 'darwin';
const ROOT = path.join(__dirname, '..');
const ICON_PATH = path.join(ROOT, 'assets', 'icon.png');

const DEFAULT_SIZE = { width: 1270, height: 880 };
const MIN_SIZE = { width: 980, height: 620 };

process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true';

if (process.env.BOARD_USER_DATA) {
  app.setPath('userData', path.resolve(process.env.BOARD_USER_DATA));
}
app.setName(APP_NAME);
app.setAboutPanelOptions({
  applicationName: APP_NAME,
  applicationVersion: APP_VERSION,
  version: APP_VERSION,
  copyright: '为剧集制作进度而生 · 本地保存',
});

let mainWindow = null;
let store = null;
let windowState = { ...DEFAULT_SIZE, alwaysOnTop: true };
let boundsTimer = null;
let isQuitting = false;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function defaultBounds() {
  const area = screen.getPrimaryDisplay().workArea;
  const width = Math.min(DEFAULT_SIZE.width, Math.max(MIN_SIZE.width, area.width - 60));
  const height = Math.min(DEFAULT_SIZE.height, Math.max(MIN_SIZE.height, area.height - 60));
  return {
    width,
    height,
    x: Math.round(area.x + (area.width - width) / 2),
    y: Math.round(area.y + (area.height - height) / 2),
  };
}

function boundsAreVisible(bounds) {
  if (!Number.isFinite(bounds.x) || !Number.isFinite(bounds.y)) return false;
  return screen.getAllDisplays().some((display) => {
    const area = display.workArea;
    const overlapX =
      Math.min(bounds.x + bounds.width, area.x + area.width) - Math.max(bounds.x, area.x);
    const overlapY =
      Math.min(bounds.y + bounds.height, area.y + area.height) - Math.max(bounds.y, area.y);
    return overlapX >= 120 && overlapY >= 90;
  });
}

function resolveWindowState(saved) {
  const fallback = defaultBounds();
  const area = screen.getPrimaryDisplay().workArea;
  const width = clamp(
    Number(saved.width) || fallback.width,
    MIN_SIZE.width,
    Math.max(MIN_SIZE.width, area.width - 16),
  );
  const height = clamp(
    Number(saved.height) || fallback.height,
    MIN_SIZE.height,
    Math.max(MIN_SIZE.height, area.height - 16),
  );
  let bounds = {
    width: Math.round(width),
    height: Math.round(height),
    x: Number.isFinite(saved.x) ? Math.round(saved.x) : fallback.x,
    y: Number.isFinite(saved.y) ? Math.round(saved.y) : fallback.y,
  };
  if (!boundsAreVisible(bounds)) {
    bounds = { ...bounds, x: fallback.x, y: fallback.y };
  }
  return {
    ...bounds,
    alwaysOnTop: typeof saved.alwaysOnTop === 'boolean' ? saved.alwaysOnTop : true,
  };
}

function saveWindowStateSoon() {
  clearTimeout(boundsTimer);
  boundsTimer = setTimeout(saveWindowStateNow, 260);
}

function saveWindowStateNow() {
  clearTimeout(boundsTimer);
  boundsTimer = null;
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const bounds = mainWindow.getBounds();
  windowState = {
    ...windowState,
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
  };
  try {
    store.saveWindowState(windowState);
  } catch {
    /* Losing window geometry must never block the app. */
  }
}

function applyPinned(value) {
  const pinned = Boolean(value);
  windowState.alwaysOnTop = pinned;
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setAlwaysOnTop(pinned, 'floating');
    if (IS_MAC) {
      try {
        mainWindow.setVisibleOnAllWorkspaces(pinned, {
          visibleOnFullScreen: true,
          skipTransformProcessType: true,
        });
      } catch {
        /* Older Electron versions may not support this option. */
      }
    }
    mainWindow.webContents.send('pin-changed', pinned);
  }
  saveWindowStateNow();
  buildApplicationMenu();
  return pinned;
}

function resetWindowSize() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const bounds = defaultBounds();
  mainWindow.setBounds(bounds, true);
  saveWindowStateNow();
}

function showWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  if (!mainWindow.isVisible()) mainWindow.show();
  mainWindow.focus();
}

function createWindow() {
  mainWindow = new BrowserWindow({
    ...windowState,
    title: APP_NAME,
    minWidth: MIN_SIZE.width,
    minHeight: MIN_SIZE.height,
    show: false,
    acceptFirstMouse: true,
    backgroundColor: '#f4efe4',
    titleBarStyle: IS_MAC ? 'hiddenInset' : 'default',
    trafficLightPosition: IS_MAC ? { x: 18, y: 24 } : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (IS_MAC) {
      try {
        app.focus({ steal: true });
      } catch {
        /* best effort */
      }
    }
    mainWindow.focus();
    mainWindow.setIgnoreMouseEvents(false);
    if (windowState.alwaysOnTop) {
      mainWindow.setAlwaysOnTop(true, 'floating');
    }
    if (IS_MAC && windowState.alwaysOnTop) {
      try {
        mainWindow.setVisibleOnAllWorkspaces(true, {
          visibleOnFullScreen: true,
          skipTransformProcessType: true,
        });
      } catch {
        /* best effort */
      }
    }
  });

  mainWindow.on('resize', saveWindowStateSoon);
  mainWindow.on('move', saveWindowStateSoon);
  mainWindow.on('close', saveWindowStateNow);
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  if (process.env.BOARD_CAPTURE_PATH) {
    setupCaptureHarness();
  }
}

function setupCaptureHarness() {
  mainWindow.webContents.once('did-finish-load', () => {
    setTimeout(async () => {
      try {
        if (process.env.BOARD_EVAL_FILE) {
          const script = fs.readFileSync(process.env.BOARD_EVAL_FILE, 'utf8');
          const result = await mainWindow.webContents.executeJavaScript(script, true);
          if (result !== undefined) console.log('BOARD_EVAL_RESULT', JSON.stringify(result, null, 2));
          await new Promise((resolve) => setTimeout(resolve, 450));
        }
        const image = await mainWindow.webContents.capturePage();
        fs.writeFileSync(process.env.BOARD_CAPTURE_PATH, image.toPNG());
        console.log('BOARD_CAPTURE_SAVED', process.env.BOARD_CAPTURE_PATH);
      } catch (error) {
        console.error('BOARD_CAPTURE_FAILED', error);
      } finally {
        isQuitting = true;
        app.exit(0);
      }
    }, Number(process.env.BOARD_CAPTURE_DELAY || 1100));
  });
}

function buildApplicationMenu() {
  const template = [
    {
      label: APP_NAME,
      submenu: [
        { label: `关于${APP_NAME}`, click: () => app.showAboutPanel() },
        { type: 'separator' },
        {
          label: '窗口置顶',
          type: 'checkbox',
          checked: windowState.alwaysOnTop,
          accelerator: 'CmdOrCtrl+P',
          click: (item) => applyPinned(item.checked),
        },
        { type: 'separator' },
        { role: 'hide', label: `隐藏${APP_NAME}` },
        { role: 'hideOthers', label: '隐藏其他' },
        { role: 'unhide', label: '全部显示' },
        { type: 'separator' },
        {
          label: `退出${APP_NAME}`,
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            isQuitting = true;
            app.quit();
          },
        },
      ],
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '拷贝' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' },
      ],
    },
    {
      label: '窗口',
      submenu: [
        { role: 'minimize', label: '最小化' },
        { role: 'zoom', label: '缩放' },
        { type: 'separator' },
        { label: '恢复默认大小', click: resetWindowSize },
        {
          label: '窗口置顶',
          type: 'checkbox',
          checked: windowState.alwaysOnTop,
          click: (item) => applyPinned(item.checked),
        },
        { type: 'separator' },
        { role: 'front', label: '前置全部窗口' },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.on('second-instance', () => {
  showWindow();
});

app.whenReady().then(() => {
  store = new Store(app.getPath('userData'));
  windowState = resolveWindowState(store.loadWindowState());

  if (IS_MAC && fs.existsSync(ICON_PATH)) {
    try {
      const image = nativeImage.createFromPath(ICON_PATH);
      if (!image.isEmpty()) app.dock.setIcon(image);
    } catch {
      /* Dock icon is decorative only. */
    }
  }

  buildApplicationMenu();
  createWindow();

  app.on('activate', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      showWindow();
    } else {
      createWindow();
    }
  });
});

app.on('before-quit', () => {
  isQuitting = true;
  saveWindowStateNow();
});

app.on('window-all-closed', () => {
  if (!IS_MAC || isQuitting) app.quit();
});

ipcMain.handle('board:load', () => ({
  board: store ? store.loadBoard() : null,
  pinned: windowState.alwaysOnTop,
  dataPath: store ? store.boardFile : '',
}));

ipcMain.handle('board:save', (_event, board) => {
  if (!store) return { ok: false };
  try {
    return store.saveBoard(board);
  } catch (error) {
    console.error('board:save failed', error);
    return { ok: false, error: String(error && error.message) };
  }
});

ipcMain.on('board:save-sync', (event, board) => {
  if (!store) {
    event.returnValue = { ok: false };
    return;
  }
  try {
    store.saveBoard(board);
    event.returnValue = { ok: true };
  } catch (error) {
    console.error('board:save-sync failed', error);
    event.returnValue = { ok: false };
  }
});

ipcMain.handle('pin:set', (_event, value) => applyPinned(value));

ipcMain.handle('window:reset-size', () => {
  resetWindowSize();
  return true;
});
