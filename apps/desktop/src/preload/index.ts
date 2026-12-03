import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS, type MakerEngineBridge } from '../shared/contracts';

// Specific methods only: never expose a generic IPC or command execution API.
const bridge: MakerEngineBridge = {
  getRuntimeInfo: () => ipcRenderer.invoke(IPC_CHANNELS.runtimeInfo),
  openWorkspace: () => ipcRenderer.invoke(IPC_CHANNELS.openWorkspace),
};
contextBridge.exposeInMainWorld('makerEngine', bridge);
