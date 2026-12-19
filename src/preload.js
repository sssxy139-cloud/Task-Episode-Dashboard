'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('boardAPI', {
  load: () => ipcRenderer.invoke('board:load'),
  save: (board) => ipcRenderer.invoke('board:save', board),
  saveSync: (board) => ipcRenderer.sendSync('board:save-sync', board),
  setPinned: (value) => ipcRenderer.invoke('pin:set', Boolean(value)),
  resetWindowSize: () => ipcRenderer.invoke('window:reset-size'),
  onPinChanged: (callback) => {
    const listener = (_event, value) => callback(Boolean(value));
    ipcRenderer.on('pin-changed', listener);
    return () => ipcRenderer.removeListener('pin-changed', listener);
  },
  platform: process.platform,
});
