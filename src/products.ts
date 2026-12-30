// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

import { baza } from './baza.js';

export async function productNames(): Promise<string[]> {
  const names = await baza('/products', 'GET', {}, '');
  const products = names.split('\n').map(name => name.trim()).filter(name => name.length > 0);
  return [...new Set(products)];
}

type Suggestions = {
  host: string | undefined;
  token: string | undefined;
  expires: number;
  names: Promise<string[]>;
};

let recent: Suggestions | undefined;

export async function completeProduct(prefix: string): Promise<string[]> {
  const host = process.env.ZEROCRACY_HOST;
  const token = process.env.ZEROCRACY_TOKEN;
  if (!recent || recent.host !== host || recent.token !== token || recent.expires <= Date.now()) {
    const names = productNames();
    recent = { host, token, expires: Date.now() + 5000, names };
    names.catch(() => {
      if (recent?.names === names) recent = undefined;
    });
  }
  const names = await recent.names;
  return names.filter(name => name.toLowerCase().startsWith(prefix.toLowerCase()));
}
