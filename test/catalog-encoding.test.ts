// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { once } from './helpers/once.js';

describe('product catalog encoding', () => {
  const request = { jsonrpc: '2.0' as const, id: 1, method: 'resources/list' };
  const token = process.env.ZEROCRACY_TOKEN;

  beforeEach(() => {
    process.env.ZEROCRACY_TOKEN = 'test-token';
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (token === undefined) {
      delete process.env.ZEROCRACY_TOKEN;
    } else {
      process.env.ZEROCRACY_TOKEN = token;
    }
  });

  test('does not invent a product name from an incomplete UTF-8 sequence', async () => {
    const bytes = Uint8Array.of(0x72, 0xc3, 0x0a, 0x72, 0xef, 0xbf, 0xbd);
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(bytes));
    const answer = await once(request);
    expect(answer).toHaveProperty(
      'error.message', 'Invalid UTF-8 in the response for GET /products'
    );
    expect(answer).not.toHaveProperty('result');
  });

  test('retains a replacement character explicitly sent by the server', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('r\uFFFD\ncafé'));
    const answer = await once(request);
    expect(answer.result?.resources?.map(row => row.name)).toEqual(['r\uFFFD', 'café']);
  });
});
