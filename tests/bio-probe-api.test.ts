import { describe, expect, it } from 'vitest';
import handler from '../api/astrobiology';

function mockResponse() {
  const res: any = { statusCode: 0, body: undefined, headers: {} as Record<string, string> };
  res.status = (code: number) => ((res.statusCode = code), res);
  res.json = (body: unknown) => ((res.body = body), res);
  res.setHeader = (name: string, value: string) => ((res.headers[name] = value), res);
  return res;
}

describe('Bio-Probe API', () => {
  it('only accepts POST requests', async () => {
    const res = mockResponse();
    await handler({ method: 'GET' }, res);
    expect(res.statusCode).toBe(405);
    expect(res.headers.Allow).toBe('POST');
  });

  it('rejects a request without planet data', async () => {
    const res = mockResponse();
    await handler({ method: 'POST', body: {} }, res);
    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({ success: false, error: 'Missing planet parameters' });
  });
});
