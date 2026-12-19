// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { afterEach, beforeEach, expect, jest, test } from '@jest/globals';
import { once } from './helpers/once.js';
import { server } from '../src/server.js';

beforeEach(() => {
  jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] });
});

afterEach(async () => {
  jest.useRealTimers();
  await server.close();
});

test('keeps overlapping replies paired with their request', async () => {
  const replies = Promise.allSettled([
    once({ jsonrpc: '2.0', id: 11, method: 'tools/list' }),
    once({ jsonrpc: '2.0', id: 22, method: 'prompts/list' })
  ]);
  await jest.advanceTimersByTimeAsync(10_500);
  const [tools, prompts] = await replies;
  expect(tools).toMatchObject({
    status: 'fulfilled', value: { id: 11, result: { tools: [{ name: 'give_management_advice' }] } }
  });
  expect(prompts).toMatchObject({
    status: 'fulfilled',
    value: { id: 22, result: { prompts: [{ name: 'investigate-productivity-bottlenecks' }] } }
  });
  expect(server.isConnected()).toBe(false);
});

test('continues with a waiting request after a failed one', async () => {
  const replies = Promise.allSettled([
    once({ jsonrpc: '2.0', method: 'notifications/initialized' }),
    once({ jsonrpc: '2.0', id: 33, method: 'tools/list' })
  ]);
  await jest.advanceTimersByTimeAsync(10_500);
  const [first, next] = await replies;
  expect(first.status).toBe('rejected');
  expect(next).toMatchObject({ status: 'fulfilled', value: { id: 33 } });
});
