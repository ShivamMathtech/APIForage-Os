const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('apiForge', {
  isDesktop: true,
  sendRequest: (request) => ipcRenderer.invoke('request:send', request),
  loadWorkspace: () => ipcRenderer.invoke('workspace:load'),
  saveWorkspace: (workspace) => ipcRenderer.invoke('workspace:save', workspace),
  exportWorkspace: (workspace) => ipcRenderer.invoke('workspace:export', workspace),
  importWorkspace: () => ipcRenderer.invoke('workspace:import'),
  importOpenApi: () => ipcRenderer.invoke('openapi:import'),
  startMockServer: (config) => ipcRenderer.invoke('mock:start', config),
  stopMockServer: () => ipcRenderer.invoke('mock:stop'),
  getMockStatus: () => ipcRenderer.invoke('mock:status')
});
