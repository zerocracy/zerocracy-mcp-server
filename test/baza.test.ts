// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { afterAll, beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { baza } from '../src/baza.js';
import { FakeBaza } from './fakes/FakeBaza.js';

describe('baza', () => {
  const fake = new FakeBaza();
  let host = '';

  beforeAll(async (): Promise<void> => {
    host = await fake.start();
  });

  afterAll(async (): Promise<void> => {
    await fake.close();
  });

  beforeEach(() => {
    process.env.ZEROCRACY_HOST = host;
    process.env.ZEROCRACY_TOKEN = 'test-token';
  });

  test('throws when ZEROCRACY_TOKEN is not set', async (): Promise<void> => {
    delete process.env.ZEROCRACY_HOST;
    delete process.env.ZEROCRACY_TOKEN;
    await expect(
      baza('/robots.txt', 'GET', {}, '')
    ).rejects.toThrow('You must set ZEROCRACY_TOKEN environment variable');
  });

  test('fetches plain text', async () => {
    const body = await baza('/robots.txt', 'GET', {}, '');
    expect(body).toContain('Disallow');
  });

  test.each<[string, string, Record<string, string>, string, string]>([
    ['/products', 'GET', {}, '', 'hello-world\nfoo-bar'],
    ['/mcp/tool', 'PUT', { product: 'hello-world' }, 'Help', 'Advice about hello-world'],
    ['/mcp/resource', 'PUT', { product: 'hello-world' }, '', 'Details about hello-world']
  ])(
    'fetches %s when the host has a trailing slash',
    async (path, method, params, body, expected) => {
      process.env.ZEROCRACY_HOST = `${host}/`;
      await expect(baza(path, method, params, body)).resolves.toBe(expected);
    }
  );

  test('keeps the deployment path for both catalog and advice requests', async () => {
    const requests: string[] = [];
    const proxy = createServer((req, res) => {
      req.resume();
      const target = new URL(req.url ?? '', 'http://localhost');
      requests.push(`${req.method} ${target.pathname}`);
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(req.method === 'GET' ? 'tea+coffee' : (target.searchParams.get('product') ?? ''));
    });
    try {
      proxy.listen(0, '127.0.0.1');
      await once(proxy, 'listening');
      const address = proxy.address();
      if (!address || typeof address === 'string') {
        throw new Error('Expected a local HTTP port');
      }
      for (const suffix of ['', '/', '///']) {
        process.env.ZEROCRACY_HOST = `http://127.0.0.1:${address.port}/team%20one/baza${suffix}`;
        const product = await baza('/products', 'GET', {}, '');
        expect(product).toBe('tea+coffee');
        await expect(baza('/mcp/tool', 'PUT', { product }, 'Help')).resolves.toBe(product);
      }
      expect(requests).toEqual(Array(3).fill([
        'GET /team%20one/baza/products', 'PUT /team%20one/baza/mcp/tool'
      ]).flat());
    } finally {
      process.env.ZEROCRACY_HOST = host;
      await new Promise<void>((resolve) => proxy.close(() => resolve()));
    }
  });

  test('fetches non-existing page', async () => {
    await expect(
      baza('/this/path/does/not/exist', 'POST', { product: 'hello world' }, 'boom')
    ).rejects.toThrow(
      `HTTP error 404 for POST ${host}/this/path/does/not/exist?product=hello+world`
      + ': No page at /this/path/does/not/exist'
    );
  });

  test('does not follow redirects', async () => {
    await expect(
      baza('/redirect', 'PUT', {}, '')
    ).rejects.toThrow(`HTTP error 303 for PUT ${host}/redirect?`);
  });

  test('wraps network failures in typed Error', async () => {
    const mock = jest.spyOn(globalThis, 'fetch');
    mock.mockRejectedValue(new TypeError('fetch failed'));
    try {
      await expect(baza('/test', 'GET', {}, '')).rejects.toThrow(Error);
      await expect(baza('/test', 'GET', {}, '')).rejects.toThrow(
        'Network failure for GET'
      );
    } finally {
      mock.mockRestore();
    }
  });
});
