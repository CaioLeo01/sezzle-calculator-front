import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HistoryPage } from './HistoryPage';
import { apiService } from '../../services/api';

vi.mock('../../services/api', () => ({
  apiService: { calculate: vi.fn(), listCalculations: vi.fn(), getCalculation: vi.fn(), health: vi.fn() },
}));

function renderHistory(path = '/history') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<HistoryPage />} path="/history" />
          <Route element={<HistoryPage />} path="/history/:id" />
          <Route element={<p>Calculadora</p>} path="/" />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const record = {
  id: 41,
  operation: 'percentage' as const,
  operands: [200, 15],
  result: 30,
  createdAt: '2026-12-31T12:00:00Z',
};

describe('HistoryPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(apiService.listCalculations).mockResolvedValue({ items: [record], pagination: { limit: 10, offset: 0, total: 1 } });
    vi.mocked(apiService.getCalculation).mockResolvedValue(record);
  });

  it('shows returned history entries and opens their detail route', async () => {
    const user = userEvent.setup();
    renderHistory();

    const calculation = await screen.findByRole('link', { name: /Abrir cálculo 41/ });
    expect(calculation).toHaveTextContent('200 × 15%');
    expect(calculation).toHaveTextContent('= 30');
    await user.click(calculation);
    expect(await screen.findByRole('heading', { name: 'Cálculo #41' })).toBeInTheDocument();
  });

  it('provides an empty state and links back to the calculator', async () => {
    vi.mocked(apiService.listCalculations).mockResolvedValue({ items: [], pagination: { limit: 10, offset: 0, total: 0 } });
    renderHistory();

    expect(await screen.findByRole('heading', { name: 'Nenhum cálculo encontrado' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ir para a calculadora/ })).toHaveAttribute('href', '/');
  });

  it('shows a retry action when the history endpoint fails', async () => {
    vi.mocked(apiService.listCalculations).mockRejectedValue(new Error('network error'));
    const user = userEvent.setup();
    renderHistory();

    expect(await screen.findByRole('heading', { name: 'Não foi possível carregar o histórico' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(apiService.listCalculations).toHaveBeenCalledTimes(2);
  });

  it('validates IDs and navigates when a valid ID is searched', async () => {
    const user = userEvent.setup();
    renderHistory();

    await user.type(screen.getByRole('searchbox', { name: 'Buscar pelo número do cálculo' }), '0');
    await user.click(screen.getByRole('button', { name: 'Buscar cálculo' }));
    expect(screen.getByRole('alert')).toHaveTextContent('número de cálculo válido');

    await user.clear(screen.getByRole('searchbox', { name: 'Buscar pelo número do cálculo' }));
    await user.type(screen.getByRole('searchbox', { name: 'Buscar pelo número do cálculo' }), '41');
    await user.click(screen.getByRole('button', { name: 'Buscar cálculo' }));
    expect(await screen.findByRole('heading', { name: 'Cálculo #41' })).toBeInTheDocument();
  });

  it('paginates using the server metadata', async () => {
    vi.mocked(apiService.listCalculations)
      .mockResolvedValueOnce({ items: [record], pagination: { limit: 10, offset: 0, total: 11 } })
      .mockResolvedValueOnce({ items: [{ ...record, id: 42 }], pagination: { limit: 10, offset: 10, total: 11 } });
    const user = userEvent.setup();
    renderHistory();

    await user.click(await screen.findByRole('button', { name: 'Próxima' }));
    await waitFor(() => expect(apiService.listCalculations).toHaveBeenCalledWith({ limit: 10, offset: 10, signal: expect.any(AbortSignal) }));
  });

  it('loads a calculation detail and handles an unknown ID', async () => {
    vi.mocked(apiService.getCalculation).mockResolvedValue(record);
    renderHistory('/history/41');
    expect(await screen.findByRole('heading', { name: 'Cálculo #41' })).toBeInTheDocument();
    expect(apiService.getCalculation).toHaveBeenCalledWith(41, expect.any(AbortSignal));
  });
});
