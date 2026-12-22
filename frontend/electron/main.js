
import { app, BrowserWindow, screen, ipcMain } from 'electron';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

let jarvisWindow;
let chatWindow;

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workArea;

  jarvisWindow = new BrowserWindow({
    width: 110,
    height: 110,
    x: width - 130,
    y: height - 130,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  jarvisWindow.loadURL('http://localhost:5173');
}

function openChat() {
  if (chatWindow && !chatWindow.isDestroyed()) {
    chatWindow.show();
    chatWindow.focus();
    return;
  }

  chatWindow = new BrowserWindow({
    width: 450,
    height: 600,
    title: 'JARVIS Assistant',
    autoHideMenuBar: true,
   webPreferences: {
  preload: join(__dirname, 'preload.cjs'),
  contextIsolation: true,
  nodeIntegration: false
}
  });

  chatWindow.loadURL('http://localhost:5173/?chat=1');

  chatWindow.on('closed', () => {
    chatWindow = null;
  });
}

ipcMain.on('open-chat', openChat);

app.whenReady().then(createWindow);
