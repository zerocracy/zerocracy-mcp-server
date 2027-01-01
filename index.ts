#!/usr/bin/env -S npx tsx

// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { server } from './src/server.js';
import './src/tools.js';
import './src/resources.js';
import './src/prompts.js';

(async (): Promise<void> => {
  await server.connect(new StdioServerTransport());
  process.stdin.once('end', () => {
    // Let buffered replies drain, but stop before the SDK client escalates to SIGTERM
    // after two seconds if an unfinished Baza request keeps the event loop alive.
    setTimeout(() => process.exit(), 1000).unref();
  });
})().catch((err) => {
  console.error('Failed to start MCP server:', err);
  process.exit(1);
});
