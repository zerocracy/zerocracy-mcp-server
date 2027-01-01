// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { once } from './helpers/once.js';

describe('catalog response media type', () => {
  beforeEach(() => {
    jest.replaceProperty(process, 'env', { ...process.env, ZEROCRACY_TOKEN: 'test' });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const request = { jsonrpc: '2.0' as const, id: 1, method: 'resources/list' };

  test('rejects a successful HTML landing page instead of listing its lines', async () => {
    const page = new Response('<html>\nMaintenance\n</html>', {
      headers: { 'Content-Type': 'Text/HTML; charset=utf-8' }
    });
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(page);
    const response = await once(request);
    expect(response).toHaveProperty('error.message', expect.stringContaining('/products'));
    expect(response.result).toBeUndefined();
    expect(page.bodyUsed).toBe(true);
  });

  test('keeps product names from a plain text catalog', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('Maintenance\nsecond'));
    const response = await once(request);
    expect(response.result?.resources?.map(item => item.name)).toEqual(['Maintenance', 'second']);
  });
});
