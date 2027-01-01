// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { expect, test } from '@jest/globals';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

test('starts from a project with its own TypeScript paths', (): void => {
  const cwd = mkdtempSync(join(tmpdir(), 'mcp caller '));
  try {
    writeFileSync(join(cwd, 'tsconfig.json'), JSON.stringify({
      compilerOptions: { baseUrl: '.', paths: { zod: ['./custom.ts'] } }
    }));
    writeFileSync(join(cwd, 'custom.ts'), 'export const version = 1;');
    const request = {
      jsonrpc: '2.0', id: 1, method: 'initialize',
      params: {
        protocolVersion: '2025-03-26', capabilities: {},
        clientInfo: { name: 'local-project', version: '1.0.0' }
      }
    };
    const result = spawnSync(process.execPath, [resolve('cli.cjs')], {
      cwd, encoding: 'utf8', input: JSON.stringify(request) + '\n', timeout: 30000
    });
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout).result.serverInfo.name).toBe('zerocracy-mcp-server');
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
