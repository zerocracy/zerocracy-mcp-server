// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { afterAll, beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';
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

  test('releases the response stream after reading an HTTP error from its headers', async () => {
    const stopped = jest.fn<() => void>();
    const body = new ReadableStream<Uint8Array>({ cancel: stopped });
    const response = new Response(body, {
      status: 403, headers: { 'X-Zerocracy-Failure': 'Access denied' }
    });
    const request = jest.spyOn(globalThis, 'fetch').mockResolvedValue(response);
    try {
      await expect(baza('/mcp/resource', 'PUT', {}, '')).rejects.toThrow(
        'HTTP error 403: Access denied'
      );
      expect(stopped).toHaveBeenCalledTimes(1);
    } finally {
      request.mockRestore();
    }
  });

  test('keeps the HTTP failure when the response stream has already failed', async () => {
    const body = new ReadableStream<Uint8Array>({
      start(controller): void { controller.error(new Error('connection closed')); }
    });
    const response = new Response(body, {
      status: 502, headers: { 'X-Zerocracy-Failure': 'Gateway unavailable' }
    });
    const request = jest.spyOn(globalThis, 'fetch').mockResolvedValue(response);
    try {
      await expect(baza('/mcp/resource', 'PUT', {}, '')).rejects.toThrow(
        'HTTP error 502: Gateway unavailable'
      );
    } finally {
      request.mockRestore();
    }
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
