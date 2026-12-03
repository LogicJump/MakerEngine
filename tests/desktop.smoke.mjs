import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { _electron as electron } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const desktop = path.join(root, 'apps/desktop');
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
if (process.env.MAKERENGINE_RENDERER_URL)
  env.ELECTRON_RENDERER_URL = process.env.MAKERENGINE_RENDERER_URL;

test('desktop startup, isolated IPC, and real workspace preview', {
  timeout: 45_000,
}, async (t) => {
  const app = await electron.launch({ args: [desktop], cwd: root, env });
  const errors = [];
  try {
    const page = await app.firstWindow();
    page.on('pageerror', (error) => errors.push(error.message));
    await page
      .getByRole('heading', { name: '从一个想法，开始造物。' })
      .waitFor({ timeout: 15_000 });

    await t.test('loads the MakerEngine shell and real runtime data', async () => {
      assert.match(await page.title(), /MakerEngine/);
      const runtime = await page.evaluate(() => window.makerEngine.getRuntimeInfo());
      assert.equal(runtime.name, 'MakerEngine');
      assert.match(runtime.electron, /^\d+\./);
      assert.equal(runtime.platform, process.platform);
    });

    await t.test('isolates Node and exposes only specific bridge methods', async () => {
      const isolation = await page.evaluate(() => ({
        nodeRequire: typeof window.require,
        bridge: Object.keys(window.makerEngine).sort(),
      }));
      assert.equal(isolation.nodeRequire, 'undefined');
      assert.deepEqual(isolation.bridge, ['getRuntimeInfo', 'openWorkspace']);
      const preferences = await app.evaluate(({ BrowserWindow }) => {
        const window = BrowserWindow.getAllWindows()[0];
        return window.webContents.getLastWebPreferences();
      });
      assert.equal(preferences.contextIsolation, true);
      assert.equal(preferences.sandbox, true);
      assert.equal(preferences.nodeIntegration, false);
      const csp = await page
        .locator('meta[http-equiv="Content-Security-Policy"]')
        .getAttribute('content');
      assert.ok(csp);
      assert.equal(csp.includes("'unsafe-eval'"), false);
      if (!process.env.MAKERENGINE_RENDERER_URL)
        assert.equal(csp.includes("'unsafe-inline'"), false);
    });

    await t.test('previews a chosen directory without changing its contents', async () => {
      // Replace only the native picker boundary; filesystem access and IPC remain real.
      await app.evaluate(({ dialog }, directory) => {
        dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [directory] });
      }, root);
      await page.getByRole('button', { name: '打开工程目录', exact: true }).click();
      await page
        .getByRole('heading', { name: 'EasyEDA-Agent', exact: true })
        .waitFor({ timeout: 15_000 });
      await page.getByText('README.md', { exact: true }).waitFor({ timeout: 15_000 });
      assert.equal(await page.getByText('MCP / CAD 尚未连接', { exact: true }).count(), 1);
    });

    await mkdir(path.join(root, 'output'), { recursive: true });
    await page.screenshot({ path: path.join(root, 'output/desktop-smoke.png') });
    assert.deepEqual(errors, []);
  } finally {
    await app.close();
  }
});
