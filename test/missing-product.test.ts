// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { createServer } from 'node:http';
import { once as event } from 'node:events';
import { expect, test } from '@jest/globals';
import { once } from './helpers/once.js';

const read = async (status: number): ReturnType<typeof once> => {
  const host = process.env.ZEROCRACY_HOST;
  const token = process.env.ZEROCRACY_TOKEN;
  const api = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const valid = req.method === 'PUT' && url.pathname === '/mcp/resource'
      && url.searchParams.get('product') === 'retired';
    res.writeHead(valid ? status : 400, { 'X-Zerocracy-Failure': 'Product lookup failed' });
    res.end();
  });
  try {
    api.listen(0, '127.0.0.1');
    await event(api, 'listening');
    const address = api.address();
    if (!address || typeof address === 'string') {
      throw new Error('Expected an HTTP address');
    }
    process.env.ZEROCRACY_HOST = 'http://127.0.0.1:' + address.port;
    process.env.ZEROCRACY_TOKEN = 'test-only';
    return await once({
      jsonrpc: '2.0', id: 2, method: 'resources/read',
      params: { uri: 'products://retired' }
    });
  } finally {
    if (host === undefined) delete process.env.ZEROCRACY_HOST;
    else process.env.ZEROCRACY_HOST = host;
    if (token === undefined) delete process.env.ZEROCRACY_TOKEN;
    else process.env.ZEROCRACY_TOKEN = token;
    await new Promise<void>(resolve => api.close(() => resolve()));
  }
};

test('reports a missing product with its MCP URI', async () => {
  expect(await read(404)).toMatchObject({
    error: { code: -32002, data: { uri: 'products://retired' } }
  });
});

test('keeps provider failures distinct from missing products', async () => {
  expect(await read(503)).toMatchObject({
    error: { code: -32603, message: expect.stringContaining('503') }
  });
});
