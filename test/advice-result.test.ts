// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { describe, expect, jest, test } from '@jest/globals';

const advice = jest.fn<() => Promise<string>>();
jest.unstable_mockModule('../src/baza.js', () => ({ baza: advice }));
const { once } = await import('./helpers/once.js');

describe('management advice results', () => {
  const request = {
    jsonrpc: '2.0' as const,
    id: 1,
    method: 'tools/call',
    params: {
      name: 'give_management_advice',
      arguments: { product: 'sample', concern: 'Why are reviews slow?' }
    }
  };

  test.each(['', ' \n\t'])('reports a tool error for blank advice %j', async (text) => {
    advice.mockResolvedValueOnce(text);
    const answer = await once(request);
    expect(answer.result).toHaveProperty('isError', true);
    expect(answer.result?.content?.[0].text).toContain('advice');
  });

  test('preserves formatting in nonempty advice', async () => {
    const text = '  Assign one reviewer.\n';
    advice.mockResolvedValueOnce(text);
    const answer = await once(request);
    expect(answer.result?.content?.[0].text).toBe(text);
  });
});
