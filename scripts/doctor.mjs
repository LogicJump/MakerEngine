import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const pnpmVersion = process.env.npm_config_user_agent?.match(/^pnpm\/(\S+)/)?.[1];
let failed = !pnpmVersion;
console.log(`${pnpmVersion ? 'OK' : 'FAIL'} pnpm: ${pnpmVersion ?? '请通过 pnpm env:check 运行'}`);
const checks = [
  { name: 'Node.js', command: process.execPath, args: ['--version'], required: true },
  { name: 'Git', command: 'git', args: ['--version'], required: true },
  { name: 'Python (领域工具，可选)', command: 'python', args: ['--version'], required: false },
  { name: 'uv (领域工具，可选)', command: 'uv', args: ['--version'], required: false },
];
for (const check of checks) {
  const result = spawnSync(check.command, check.args, {
    encoding: 'utf8',
    timeout: 10_000,
    windowsHide: true,
  });
  const ok = result.status === 0;
  console.log(
    `${ok ? 'OK' : check.required ? 'FAIL' : 'OPTIONAL'} ${check.name}: ${ok ? result.stdout.trim() : '未找到或无法运行'}`,
  );
  if (!ok && check.required) failed = true;
}
try {
  const workspaceRequire = createRequire(
    new URL('../packages/tool-runtime/package.json', import.meta.url),
  );
  const sdkPath = workspaceRequire.resolve('@modelcontextprotocol/sdk/client/index.js');
  const sdk = await import(pathToFileURL(sdkPath).href);
  if (typeof sdk.Client !== 'function') throw new Error('MCP Client 不可用');
  console.log('OK MCP SDK: 工具运行时依赖可加载');
} catch (error) {
  console.log(`FAIL MCP SDK: ${error.message}`);
  failed = true;
}
console.log('INFO 外部工具与模型连接由各适配器验证；本检查不会操作设备或发送模型请求。');
process.exitCode = failed ? 1 : 0;
