import { describe, expect, it, vi } from 'vitest';
import { ApiError, createApiService } from './calculation.service';

const calculation = {
  id: 41,
  operation: 'percentage' as const,
  operands: [200, 15],
  result: 30,
  createdAt: '2026-12-31T12:00:00Z',
};

function response(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

describe('createApiService', () => {
  it('posts a calculation with the expected JSON contract', async () => {
    const fetcher = vi.fn().mockResolvedValue(response(calculation, 201));
    const service = createApiService('http://localhost:7070/', fetcher);

    await expect(service.calculate({ operation: 'percentage', operands: [200, 15] })).resolves.toEqual(calculation);
    expect(fetcher).toHaveBeenCalledWith(
      'http://localhost:7070/api/v1/calculations',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operation: 'percentage', operands: [200, 15] }),
      }),
    );
  });

  it('lists history with pagination and returns pagination metadata', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      response({ items: [calculation], pagination: { limit: 10, offset: 20, total: 31 } }),
    );
    const service = createApiService('http://localhost:7070', fetcher);

    await expect(service.listCalculations({ limit: 10, offset: 20 })).resolves.toEqual({
      items: [calculation],
      pagination: { limit: 10, offset: 20, total: 31 },
    });
    expect(fetcher).toHaveBeenCalledWith(
      'http://localhost:7070/api/v1/calculations?limit=10&offset=20',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('uses default pagination values and loads a record by id', async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(response({ items: [calculation], pagination: { limit: 20, offset: 0, total: 1 } }))
      .mockResolvedValueOnce(response(calculation));
    const service = createApiService('http://localhost:7070', fetcher);

    await service.listCalculations();
    await expect(service.getCalculation(41)).resolves.toEqual(calculation);
    expect(fetcher.mock.calls[0]?.[0]).toBe('http://localhost:7070/api/v1/calculations?limit=20&offset=0');
    expect(fetcher.mock.calls[1]?.[0]).toBe('http://localhost:7070/api/v1/calculations/41');
  });

  it('checks liveness and readiness endpoints', async () => {
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(response({ status: 'ok' })));
    const service = createApiService('http://localhost:7070', fetcher);

    await service.health('live');
    await service.health('ready');
    expect(fetcher.mock.calls.map((call) => call[0])).toEqual([
      'http://localhost:7070/health/live',
      'http://localhost:7070/health/ready',
    ]);
  });

  it('passes cancellation signals to fetch', async () => {
    const fetcher = vi.fn().mockResolvedValue(response({ items: [], pagination: { limit: 20, offset: 0, total: 0 } }));
    const service = createApiService('http://localhost:7070', fetcher);
    const controller = new AbortController();

    await service.listCalculations({ signal: controller.signal });
    expect(fetcher.mock.calls[0]?.[1]?.signal).toBeInstanceOf(AbortSignal);
    expect(fetcher.mock.calls[0]?.[1]?.signal).not.toBe(controller.signal);
  });

  it('propagates external cancellation and maps request timeout separately', async () => {
    const cancellationFetcher = vi.fn((_url: RequestInfo | URL, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
    }));
    const service = createApiService('http://localhost:7070', cancellationFetcher, 1000);
    const controller = new AbortController();
    const pending = service.listCalculations({ signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });

    const timeoutFetcher = vi.fn((_url: RequestInfo | URL, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
    }));
    const timeoutService = createApiService('http://localhost:7070', timeoutFetcher, 5);
    await expect(timeoutService.health('live')).rejects.toMatchObject({ code: 'timeout_error' });
  });

  it('maps ordinary network failures to a recoverable connection error', async () => {
    const fetcher = vi.fn().mockRejectedValue(new TypeError('socket details'));
    const service = createApiService('http://localhost:7070', fetcher);

    await expect(service.health('ready')).rejects.toMatchObject({
      code: 'network_error',
      message: 'Não foi possível conectar à API. Verifique a conexão e tente novamente.',
    });
  });

  it('maps documented API errors into a safe typed error', async () => {
    const fetcher = vi.fn().mockResolvedValue(response({ error: { code: 'domain_error', message: 'Division by zero' } }, 422));
    const service = createApiService('http://localhost:7070', fetcher);

    await expect(service.calculate({ operation: 'divide', operands: [8, 0] })).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
      code: 'domain_error',
      message: 'Division by zero',
    });
    await expect(service.calculate({ operation: 'divide', operands: [8, 0] })).rejects.toBeInstanceOf(ApiError);
  });

  it('does not expose internal response details for unexpected errors', async () => {
    const fetcher = vi.fn().mockResolvedValue(response({ detail: 'database password: hidden' }, 500));
    const service = createApiService('http://localhost:7070', fetcher);

    await expect(service.getCalculation(41)).rejects.toMatchObject({
      status: 500,
      message: 'Não foi possível concluir a solicitação.',
    });
  });

  it('rejects malformed JSON responses with a stable error', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('{', { status: 200 }));
    const service = createApiService('http://localhost:7070', fetcher);

    await expect(service.getCalculation(41)).rejects.toMatchObject({ code: 'invalid_response' });
  });

  it('rejects valid JSON that does not match the API contract', async () => {
    const fetcher = vi.fn().mockResolvedValue(response({ items: [{ id: 'invalid' }], pagination: {} }));
    const service = createApiService('http://localhost:7070', fetcher);

    await expect(service.listCalculations()).rejects.toMatchObject({ code: 'invalid_response' });
  });

  it('rejects an empty API base URL before making a request', async () => {
    const fetcher = vi.fn();
    const service = createApiService('', fetcher);

    await expect(service.health('live')).rejects.toMatchObject({ code: 'configuration_error' });
    expect(fetcher).not.toHaveBeenCalled();
  });
});
