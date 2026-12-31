import { operations, operandCount } from '../types/calculation';
import type { CalculationRecord, CalculationRequest, HistoryOptions, HistoryResponse } from '../types/calculation';

type ApiErrorPayload = {
  error?: { code?: unknown; message?: unknown };
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const genericMessage = 'Não foi possível concluir a solicitação.';

function isCalculationRecord(value: unknown): value is CalculationRecord {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Partial<CalculationRecord>;
  if (typeof record.id !== 'number' || !Number.isInteger(record.id) || record.id <= 0) return false;
  if (!record.operation || !operations.includes(record.operation)) return false;
  if (!Array.isArray(record.operands) || record.operands.some((operand) => typeof operand !== 'number' || !Number.isFinite(operand))) return false;
  if (record.operands.length !== operandCount(record.operation)) return false;
  return typeof record.result === 'number' && Number.isFinite(record.result) && typeof record.createdAt === 'string';
}

function invalidResponse(): never {
  throw new ApiError('A API retornou uma resposta inválida.', 0, 'invalid_response');
}

function safeApiMessage(payload: unknown): { message: string; code: string } {
  if (typeof payload !== 'object' || payload === null) return { message: genericMessage, code: 'request_failed' };
  const error = (payload as ApiErrorPayload).error;
  if (!error || typeof error !== 'object') return { message: genericMessage, code: 'request_failed' };
  return {
    message: typeof error.message === 'string' ? error.message : genericMessage,
    code: typeof error.code === 'string' ? error.code : 'request_failed',
  };
}

export function createApiService(baseUrl: string, fetcher: typeof fetch = fetch, timeoutMs = 15_000) {
  const root = baseUrl.replace(/\/$/, '');

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    if (!root) throw new ApiError('Configure VITE_API_BASE_URL no arquivo de profile.', 0, 'configuration_error');

    const controller = new AbortController();
    const externalSignal = init?.signal;
    let didTimeOut = false;
    const abortRequest = () => controller.abort(externalSignal?.reason);
    if (externalSignal?.aborted) abortRequest();
    else externalSignal?.addEventListener('abort', abortRequest, { once: true });
    const timeout = globalThis.setTimeout(() => {
      didTimeOut = true;
      controller.abort(new DOMException('Request timed out.', 'TimeoutError'));
    }, timeoutMs);

    let response: Response;
    try {
      response = await fetcher(`${root}${path}`, { ...init, signal: controller.signal });
    } catch (error) {
      if (externalSignal?.aborted) throw error;
      if (didTimeOut) throw new ApiError('A solicitação demorou demais. Tente novamente.', 0, 'timeout_error');
      if (error instanceof DOMException && error.name === 'AbortError') throw error;
      throw new ApiError('Não foi possível conectar à API. Verifique a conexão e tente novamente.', 0, 'network_error');
    } finally {
      globalThis.clearTimeout(timeout);
      externalSignal?.removeEventListener('abort', abortRequest);
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new ApiError('A API retornou uma resposta inválida.', response.status, 'invalid_response');
    }

    if (!response.ok) {
      if (response.status >= 500) {
        throw new ApiError(genericMessage, response.status, 'request_failed');
      }
      const apiError = safeApiMessage(payload);
      throw new ApiError(apiError.message, response.status, apiError.code);
    }

    return payload as T;
  }

  return {
    calculate(request: CalculationRequest): Promise<CalculationRecord> {
      return requestResult('/api/v1/calculations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });
    },
    async listCalculations(options: HistoryOptions = {}): Promise<HistoryResponse> {
      const limit = options.limit ?? 20;
      const offset = options.offset ?? 0;
      const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
      const payload = await request<unknown>(`/api/v1/calculations?${params.toString()}`, { method: 'GET', signal: options.signal });
      if (typeof payload !== 'object' || payload === null) return invalidResponse();
      const history = payload as Partial<HistoryResponse>;
      const pagination = history.pagination;
      if (!Array.isArray(history.items) || !history.items.every(isCalculationRecord)) return invalidResponse();
      if (!pagination || !Number.isInteger(pagination.limit) || pagination.limit <= 0) return invalidResponse();
      if (!Number.isInteger(pagination.offset) || pagination.offset < 0) return invalidResponse();
      if (!Number.isInteger(pagination.total) || pagination.total < 0) return invalidResponse();
      return history as HistoryResponse;
    },
    async getCalculation(id: number, signal?: AbortSignal): Promise<CalculationRecord> {
      const payload = await request<unknown>(`/api/v1/calculations/${id}`, { method: 'GET', signal });
      if (!isCalculationRecord(payload)) return invalidResponse();
      return payload;
    },
    async health(kind: 'live' | 'ready', signal?: AbortSignal): Promise<{ status: string }> {
      const payload = await request<unknown>(`/health/${kind}`, { method: 'GET', signal });
      if (typeof payload !== 'object' || payload === null || typeof (payload as { status?: unknown }).status !== 'string') {
        return invalidResponse();
      }
      return payload as { status: string };
    },
  };

  async function requestResult(path: string, init: RequestInit): Promise<CalculationRecord> {
    const payload = await request<unknown>(path, init);
    if (!isCalculationRecord(payload)) return invalidResponse();
    return payload;
  }
}
