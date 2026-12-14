import { ApiError } from './ApiError';
import { createHttpClient } from './httpClient';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('createHttpClient', () => {
  it('sends the bearer token and parses JSON', async () => {
    const fetchFn = vi.fn().mockResolvedValue(json({ ok: true }));
    const client = createHttpClient({ baseUrl: 'http://api.test', getToken: () => 'abc', fetchFn });

    await expect(client.get('/ping')).resolves.toEqual({ ok: true });

    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe('http://api.test/ping');
    expect(init.headers.Authorization).toBe('Bearer abc');
  });

  it('turns a failed response into an ApiError carrying the server message', async () => {
    const fetchFn = vi.fn().mockResolvedValue(json({ message: 'Task not found.' }, 404));
    const client = createHttpClient({ baseUrl: '', fetchFn });

    const error = await client.get('/tasks/x').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, message: 'Task not found.' });
  });

  it('reports 401 responses so the app can end the session', async () => {
    const onUnauthorized = vi.fn();
    const fetchFn = vi.fn().mockResolvedValue(json({ message: 'expired' }, 401));
    const client = createHttpClient({ baseUrl: '', fetchFn, onUnauthorized });

    await expect(client.get('/me')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('maps network failures to status 0', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    const client = createHttpClient({ baseUrl: '', fetchFn });
    await expect(client.get('/x')).rejects.toMatchObject({ status: 0 });
  });
});
