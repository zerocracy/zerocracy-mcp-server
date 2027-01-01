// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { expect, jest, test } from '@jest/globals';
import { server } from '../src/server.js';
import { once } from './helpers/once.js';

test('disconnects the test transport when the reply times out', async (): Promise<void> => {
  jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] });
  try {
    const timeout = expect(once({
      jsonrpc: '2.0', method: 'notifications/initialized'
    })).rejects.toThrow('Timeout waiting for response');
    await jest.advanceTimersByTimeAsync(10_050);
    await timeout;
    expect(server.isConnected()).toBe(false);
  } finally {
    jest.useRealTimers();
    await server.close();
  }
});
