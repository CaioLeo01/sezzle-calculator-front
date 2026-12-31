import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { apiService } from '../services/api';
import { queryKeys, useCalculateMutation, useHistoryQuery } from './calculation.queries';

vi.mock('../services/api', () => ({
  apiService: {
    calculate: vi.fn(),
    listCalculations: vi.fn(),
    getCalculation: vi.fn(),
  },
}));

function wrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('calculation queries', () => {
  it('includes pagination in history query keys', () => {
    expect(queryKeys.history({ limit: 10, offset: 20 })).toEqual(['calculations', 'history', { limit: 10, offset: 20 }]);
  });

  it('loads history with the requested page', async () => {
    vi.mocked(apiService.listCalculations).mockResolvedValue({
      items: [],
      pagination: { limit: 10, offset: 20, total: 0 },
    });
    const { result } = renderHook(() => useHistoryQuery({ limit: 10, offset: 20 }), { wrapper: wrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(apiService.listCalculations).toHaveBeenCalledWith({ limit: 10, offset: 20, signal: expect.any(AbortSignal) });
  });

  it('calculates and invalidates all history pages after success', async () => {
    vi.mocked(apiService.calculate).mockResolvedValue({
      id: 41,
      operation: 'add',
      operands: [2, 3],
      result: 5,
      createdAt: '2026-12-31T12:00:00Z',
    });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const queryWrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useCalculateMutation(), { wrapper: queryWrapper });

    await result.current.mutateAsync({ operation: 'add', operands: [2, 3] });
    expect(apiService.calculate).toHaveBeenCalledWith({ operation: 'add', operands: [2, 3] });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.allHistory });
  });
});
