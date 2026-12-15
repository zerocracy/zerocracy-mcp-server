// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { expect, test } from '@jest/globals';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { createInterface } from 'node:readline';

test.each([
  { finish: false, state: 'remains unfinished' },
  { finish: true, state: 'finishes shortly after EOF' }
])('exits cleanly when the catalog $state', async ({ finish }): Promise<void> => {
  const http = createServer();
  http.listen(0, '127.0.0.1');
  await once(http, 'listening');
  const address = http.address();
  if (!address || typeof address === 'string') {
    throw new Error('Expected a loopback port');
  }
  const child = spawn(process.execPath, ['cli.cjs'], {
    env: {
      ...process.env,
      ZEROCRACY_HOST: `http://127.0.0.1:${address.port}`,
      ZEROCRACY_TOKEN: 'test-only'
    }
  });
  const replies = createInterface({ input: child.stdout });
  const signal = AbortSignal.timeout(10000);
  try {
    const init = once(replies, 'line', { signal });
    child.stdin.write(JSON.stringify({
      jsonrpc: '2.0', id: 1, method: 'initialize',
      params: {
        protocolVersion: '2025-11-25', capabilities: {},
        clientInfo: { name: 'shutdown-test', version: '1.0.0' }
      }
    }) + '\n');
    expect(JSON.parse((await init)[0])).toHaveProperty('result.serverInfo');
    child.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
    const pending = once(http, 'request', { signal });
    child.stdin.write('{"jsonrpc":"2.0","id":2,"method":"resources/list"}\n');
    const [request, response] = await pending;
    expect(request.url).toMatch(/^\/products/);
    response.write('first-product\n');
    const deadline = AbortSignal.timeout(2500);
    const exit = once(child, 'close', { signal: deadline }).catch((error) => {
      if (deadline.aborted) {
        throw new Error('CLI still running 2500ms after closing stdin');
      }
      throw error;
    });
    const lines: string[] = [];
    replies.on('line', (line) => lines.push(line));
    child.stdin.end();
    if (finish) {
      setTimeout(() => response.end('last-product\n'), 100);
    }
    expect(await exit).toEqual([0, null]);
    if (finish) {
      expect(JSON.parse(lines[0])).toMatchObject({
        id: 2,
        result: { resources: [{ name: 'first-product' }, { name: 'last-product' }] }
      });
    }
  } finally {
    replies.close();
    child.stdin.end();
    http.close();
    http.closeAllConnections();
    if (child.exitCode === null && child.signalCode === null) {
      const stop = setTimeout(() => child.kill('SIGKILL'), 1000);
      try {
        await once(child, 'exit');
      } finally {
        clearTimeout(stop);
      }
    }
  }
}, 20000);
