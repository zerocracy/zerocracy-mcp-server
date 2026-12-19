// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { createRequire } from 'node:module';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

const { version } = createRequire(import.meta.url)('../package.json') as { version: string };

export const server = new McpServer(
  {
    name: 'zerocracy-mcp-server',
    version
  },
  {
    capabilities: {
      resources: {},
      tools: {}
    }
  }
);
