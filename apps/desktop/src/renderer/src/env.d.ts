import type { MakerEngineBridge } from '../../shared/contracts';

declare global {
  interface Window {
    makerEngine: MakerEngineBridge;
  }
}
