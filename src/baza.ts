// SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
// SPDX-License-Identifier: MIT

export const baza = async function(path: string, method: string,
  params: Record<string, string>, body: string): Promise<string> {
  const base = (process.env.ZEROCRACY_HOST ?? 'https://www.zerocracy.com').replace(/\/+$/, '');
  const query = new URLSearchParams(params);
  const uri = `${base}${path}?${query.toString()}`;
  const headers: HeadersInit = new Headers();
  headers.set('Content-Type', 'text/plain');
  const token = process.env.ZEROCRACY_TOKEN;
  if (!token) {
    throw new Error("You must set ZEROCRACY_TOKEN environment variable");
  }
  headers.set('X-Zerocracy-Token', token);
  const meta: Record<string, unknown> = {
    method: method,
    headers: headers,
    redirect: 'manual'
  };
  if (body.length > 0) {
    meta['body'] = body;
  }
  let response: Response;
  try {
    response = await fetch(uri, meta);
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : String(error);
    const failure = new Error(
      `Network failure for ${method} ${uri}: ${reason}`
    );
    Object.defineProperty(failure, 'cause', { value: error });
    throw failure;
  }
  if (response.status != 200) {
    let error = `HTTP error ${response.status} for ${method} ${uri}`;
    const why = response.headers.get('X-Zerocracy-Failure');
    if (why) {
      error += `: ${why}`;
    }
    throw new Error(error);
  }
  return await response.text();
}
