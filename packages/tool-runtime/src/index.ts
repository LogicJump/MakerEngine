import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import {
  StdioClientTransport,
  type StdioServerParameters,
} from '@modelcontextprotocol/sdk/client/stdio.js';
import { CallToolResultSchema } from '@modelcontextprotocol/sdk/types.js';

export type StdioServerConfig = Pick<StdioServerParameters, 'command' | 'args' | 'cwd'>;

async function withClient<T>(
  server: StdioServerConfig,
  operation: (client: Client) => Promise<T>,
): Promise<T> {
  const client = new Client({ name: 'makerengine', version: '0.1.0' });
  const transport = new StdioClientTransport({ ...server, stderr: 'ignore' });
  try {
    await client.connect(transport, { timeout: 5_000 });
    return await operation(client);
  } finally {
    await client.close();
  }
}

export function inspectStdioServer(server: StdioServerConfig) {
  return withClient(server, async (client) => {
    const result = await client.listTools({}, { timeout: 5_000 });
    return result.tools;
  });
}

export function callStdioTool(
  server: StdioServerConfig,
  name: string,
  args: Record<string, unknown>,
) {
  return withClient(server, async (client) => {
    const result = CallToolResultSchema.parse(
      await client.callTool({ name, arguments: args }, undefined, { timeout: 5_000 }),
    );
    if (result.isError) {
      const message = result.content
        .filter((item) => item.type === 'text')
        .map((item) => item.text)
        .join('\n');
      throw new Error(message || `Tool failed: ${name}`);
    }
    return result;
  });
}
