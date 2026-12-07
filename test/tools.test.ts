// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { describe, expect, test, jest } from '@jest/globals';

type Baza = (
  path: string, method: string,
  params: Record<string, string>, body: string
) => Promise<string>;
const mock = jest.fn<Baza>();

jest.unstable_mockModule('../src/baza.js', () => ({
  baza: mock,
}));

const { once } = await import('./helpers/once.js');

describe('tools', () => {
  test('forwards the product and concern to Baza and returns its advice', async (): Promise<void> => {
    const product = 'product1';
    const concern = 'Why are releases delayed?';
    const advice = 'Review the release checklist.';
    mock.mockResolvedValueOnce(advice);
    const answer = await once({
      jsonrpc: '2.0' as const,
      id: 1,
      method: 'tools/call',
      params: {
        name: 'give_management_advice',
        arguments: { product, concern }
      },
    });
    expect(mock).toHaveBeenCalledTimes(1);
    expect(mock).toHaveBeenCalledWith('/mcp/tool', 'PUT', { name: 'advice', product }, concern);
    expect(answer.result?.content).toStrictEqual([{ type: 'text', text: advice }]);
  });
});
