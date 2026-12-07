// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { baza } from './baza.js';
import { completeProduct, productNames } from './products.js';
import { to_gpt } from './to_gpt.js';
import { server } from './server.js';

export type Resource = {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
};

server.resource(
  'product',
  new ResourceTemplate(
    'products://{name}',
    {
      complete: { name: completeProduct },
      list: async (): Promise<{ resources: Resource[] }> => {
        const products = await productNames();
        const list = products.map((product) => ({
          uri: `products://${product}`,
          name: product,
          description: to_gpt(
            `
            A software product named \"${product}\" is being developed by
            a team of programmers under the supervision of Zerocracy.
            `
          ),
          mimeType: 'text/plain'
        }));
        return { resources: list };
      }
    }
  ),
  async (uri, { name }) => ({
    contents: [{
      uri: uri.href,
      text: await baza(
        '/mcp/resource', 'PUT',
        { name: 'product', product: String(name) },
        ''
      )
    }]
  })
);
