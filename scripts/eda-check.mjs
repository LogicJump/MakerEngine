import { spawnSync } from 'node:child_process';
import { inspectStdioServer } from '../packages/tool-runtime/src/index.ts';

// Read-only: do not open/close editor sessions or invoke design commands.
const command =
  process.env.LCEDA_PRO_PATH ?? (process.platform === 'win32' ? 'lceda-pro.exe' : 'lceda-pro');

try {
  const result = spawnSync(command, ['doctor'], {
    encoding: 'utf8',
    timeout: 15_000,
    windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'EDA doctor 执行失败');
  const report = JSON.parse(result.stdout.trim());
  if (report.ok !== true || report.value?.connected !== true) {
    throw new Error('EDA 端点尚未连接，请先打开兼容版本的专业版客户端');
  }
  if (report.value.versionMatch !== true) throw new Error('EDA CLI 与端点版本不一致');
  console.log(`OK EDA bridge: ${report.value.bridgeVersion}`);
  const tools = await inspectStdioServer({ command, args: ['--mcp', 'stdio'] });
  if (tools.length === 0) throw new Error('EDA MCP 未返回工具');
  console.log(`OK MCP stdio: ${tools.length} 个入口工具`);
  for (const tool of tools) console.log(`  - ${tool.name}`);
  console.log('只读预检完成：未打开、修改或关闭任何设计会话。');
} catch (error) {
  console.error(`FAIL EDA: ${error.message}`);
  process.exitCode = 1;
}
