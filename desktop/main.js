// 홍김동전 도라와 주우세호 윈도우 시험판: 웹게임(index.html)을 Electron 창으로 띄움
// F11 전체화면 · Esc는 게임이 씀 · 메뉴 막대 숨김
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 720, useContentSize: true, minWidth: 640, minHeight: 360,
    backgroundColor: '#0a0814', title: '홍김동전 도라와 주우세호 — 팬메이드 게임',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'game', 'index.html'));
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  // 게임 안 링크가 새 창을 열지 않게 함 (외부 주소 없음)
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
