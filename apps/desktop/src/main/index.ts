import { readdir } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { app, BrowserWindow, dialog, type IpcMainInvokeEvent, ipcMain, session } from 'electron';
import { IPC_CHANNELS, type RuntimeInfo, type WorkspaceSnapshot } from '../shared/contracts';

const directory = dirname(fileURLToPath(import.meta.url));
let mainWindow: BrowserWindow | null = null;

function assertMainFrame(event: IpcMainInvokeEvent): void {
  if (
    !mainWindow ||
    event.sender !== mainWindow.webContents ||
    event.senderFrame !== mainWindow.webContents.mainFrame
  ) {
    throw new Error('Untrusted IPC sender');
  }
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 900,
    minHeight: 640,
    title: '造物引擎 · MakerEngine',
    backgroundColor: '#f7f7f4',
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(directory, '../preload/index.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event) => event.preventDefault());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
  if (process.env.ELECTRON_RENDERER_URL) {
    void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    void mainWindow.loadFile(join(directory, '../renderer/index.html'));
  }
}

app.whenReady().then(() => {
  app.setName('MakerEngine');
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) =>
    callback(false),
  );
  ipcMain.handle(IPC_CHANNELS.runtimeInfo, (event): RuntimeInfo => {
    assertMainFrame(event);
    return {
      name: app.getName(),
      version: app.getVersion(),
      electron: process.versions.electron,
      node: process.versions.node,
      platform: process.platform,
    };
  });
  ipcMain.handle(IPC_CHANNELS.openWorkspace, async (event): Promise<WorkspaceSnapshot | null> => {
    assertMainFrame(event);
    const window = mainWindow;
    if (!window) return null;
    const selection = await dialog.showOpenDialog(window, { properties: ['openDirectory'] });
    const path = selection.filePaths[0];
    if (selection.canceled || !path) return null;
    const entries = (await readdir(path, { withFileTypes: true }))
      .filter((entry) => !['.git', 'node_modules'].includes(entry.name))
      .sort(
        (a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name),
      )
      .slice(0, 100)
      .map((entry) => ({
        name: entry.name,
        kind: entry.isDirectory() ? ('directory' as const) : ('file' as const),
      }));
    return { name: basename(path), path, entries };
  });
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
