// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { afterAll, afterEach, beforeAll, expect, jest, test } from '@jest/globals';
import { baza } from '../src/baza.js';
import { FakeBaza } from './fakes/FakeBaza.js';

const fake = new FakeBaza();
let host: string;
beforeAll(async (): Promise<void> => {
  host = await fake.start();
});

afterEach((): void => {
  jest.restoreAllMocks();
});

afterAll(async (): Promise<void> => {
  await fake.close();
});

test.each(['?mode=preview', '#docs'])(
  'rejects a ZEROCRACY_HOST ending in %s before requesting an unrelated resource',
  async (suffix): Promise<void> => {
    jest.replaceProperty(process, 'env', {
      ...process.env, ZEROCRACY_HOST: `${host}/robots.txt${suffix}`, ZEROCRACY_TOKEN: 'test'
    });
    const fetch = jest.spyOn(globalThis, 'fetch');
    await expect(baza('/products', 'GET', {}, '')).rejects.toThrow('ZEROCRACY_HOST');
    expect(fetch).not.toHaveBeenCalled();
  }
);
