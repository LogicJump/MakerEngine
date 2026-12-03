export interface RuntimeInfo {
  name: string;
  version: string;
  electron: string;
  node: string;
  platform: string;
}

export interface WorkspaceEntry {
  name: string;
  kind: 'directory' | 'file';
}

export interface WorkspaceSnapshot {
  name: string;
  path: string;
  entries: WorkspaceEntry[];
}

export interface MakerEngineBridge {
  getRuntimeInfo(): Promise<RuntimeInfo>;
  openWorkspace(): Promise<WorkspaceSnapshot | null>;
}

export const IPC_CHANNELS = {
  runtimeInfo: 'makerengine:runtime-info',
  openWorkspace: 'makerengine:open-workspace',
} as const;
