// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { expect, test } from '@jest/globals';
import { ESLint } from 'eslint';

test('checks TypeScript with the recommended optional-chain rule', async (): Promise<void> => {
  const [result] = await new ESLint().lintText(
    'export const label = (row?: { name: string }): string => row?.name!;',
    { filePath: 'src/sample.ts' }
  );
  expect(result.messages.map((message) => message.ruleId)).toContain(
    '@typescript-eslint/no-non-null-asserted-optional-chain'
  );
});
