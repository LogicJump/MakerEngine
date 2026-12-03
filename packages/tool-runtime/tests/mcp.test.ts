import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { callStdioTool, inspectStdioServer } from '../src/index';

const server = {
  command: process.execPath,
  args: [fileURLToPath(new URL('./fixtures/echo-server.mjs', import.meta.url))],
};

describe('MCP stdio integration', () => {
  it('discovers tools from a real local server', async () => {
    const tools = await inspectStdioServer(server);
    expect(tools.map((tool) => tool.name)).toContain('makerengine.echo');
  });

  it('sends arguments to the server and receives its result', async () => {
    const result = await callStdioTool(server, 'makerengine.echo', { message: '造物引擎' });
    expect(result.isError).not.toBe(true);
    expect(result.content).toContainEqual({ type: 'text', text: '造物引擎' });
  });

  it('rejects an unknown tool without reporting success', async () => {
    await expect(callStdioTool(server, 'missing-tool', {})).rejects.toThrow(
      /missing-tool.*not found/i,
    );
  });
});
