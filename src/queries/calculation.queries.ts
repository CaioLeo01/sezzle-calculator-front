import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';
import type { CalculationRequest, HistoryOptions } from '../types/calculation';

export const queryKeys = {
  calculations: ['calculations'] as const,
  allHistory: ['calculations', 'history'] as const,
  history: (options: Pick<HistoryOptions, 'limit' | 'offset'> = {}) =>
    ['calculations', 'history', { limit: options.limit ?? 20, offset: options.offset ?? 0 }] as const,
  byId: (id: number) => ['calculations', 'detail', id] as const,
  health: (kind: 'live' | 'ready') => ['health', kind] as const,
};

export function useHistoryQuery(options: Pick<HistoryOptions, 'limit' | 'offset'>) {
  const limit = options.limit ?? 20;
  const offset = options.offset ?? 0;
  return useQuery({
    queryKey: queryKeys.history({ limit, offset }),
    queryFn: ({ signal }) => apiService.listCalculations({ limit, offset, signal }),
    staleTime: 10_000,
  });
}

export function useCalculationQuery(id: number) {
  return useQuery({
    queryKey: queryKeys.byId(id),
    queryFn: ({ signal }) => apiService.getCalculation(id, signal),
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useCalculateMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CalculationRequest) => apiService.calculate(request),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.allHistory });
    },
  });
}

export function useHealthQuery(kind: 'live' | 'ready') {
  return useQuery({
    queryKey: queryKeys.health(kind),
    queryFn: ({ signal }) => apiService.health(kind, signal),
    staleTime: 30_000,
  });
}
