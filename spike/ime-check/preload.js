const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  items: () => ipcRenderer.invoke('items'),
  add: (text, src) => ipcRenderer.invoke('add', text, src),
  event: (ev) => ipcRenderer.send('event', ev),
  test: (id) => ipcRenderer.send('test', id),
  onItems: (cb) => ipcRenderer.on('items', (_e, items) => cb(items)),
  onEvent: (cb) => ipcRenderer.on('event', (_e, ev) => cb(ev)),
  onCrash: (cb) => ipcRenderer.on('crash', (_e, c) => cb(c)),
  onTrayOpen: (cb) => ipcRenderer.on('tray-open', () => cb()),
  onClear: (cb) => ipcRenderer.on('clear', () => cb()),
  diag: () => ipcRenderer.invoke('diag'),
  metrics: () => ipcRenderer.invoke('metrics'),
  resetCrashes: () => ipcRenderer.invoke('reset-crashes'),
});
