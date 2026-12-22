
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('jarvis', {
  openChat: () => {
    console.log('Opening JARVIS chat...');
    ipcRenderer.send('open-chat');
  }
});
