import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CalculatorPage } from './CalculatorPage';
import { apiService } from '../../services/api';

vi.mock('../../services/api', () => ({
  apiService: { calculate: vi.fn() },
}));

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter><CalculatorPage /></MemoryRouter>
    </QueryClientProvider>,
  );
}

const record = {
  id: 42,
  operation: 'add' as const,
  operands: [2, 3],
  result: 5,
  createdAt: '2026-12-31T12:00:00Z',
};

describe('CalculatorPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sends entered operands to the API and renders the returned result', async () => {
    vi.mocked(apiService.calculate).mockResolvedValue(record);
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: '2' }));
    await user.click(screen.getByRole('button', { name: 'Adição' }));
    await user.click(screen.getByRole('button', { name: '3' }));
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    await waitFor(() => expect(apiService.calculate).toHaveBeenCalledWith({ operation: 'add', operands: [2, 3] }));
    expect(await screen.findByLabelText('Visor da calculadora')).toHaveTextContent('5');
    expect(screen.getByRole('status')).toHaveTextContent('Cálculo salvo');
    expect(screen.getByRole('status')).toHaveTextContent('histórico #42');
    expect(screen.queryByRole('button', { name: 'Limpar tudo' })).not.toBeInTheDocument();
    expect(screen.queryByText('Expressão atual', { exact: true })).not.toBeInTheDocument();
  });

  it('sends one operand for square root', async () => {
    vi.mocked(apiService.calculate).mockResolvedValue({ ...record, operation: 'sqrt', operands: [144], result: 12 });
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: '1' }));
    await user.click(screen.getByRole('button', { name: '4' }));
    await user.click(screen.getByRole('button', { name: '4' }));
    await user.click(screen.getByRole('switch', { name: 'Mostrar operações avançadas' }));
    await user.click(screen.getByRole('button', { name: 'Raiz quadrada' }));
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    await waitFor(() => expect(apiService.calculate).toHaveBeenCalledWith({ operation: 'sqrt', operands: [144] }));
  });

  it('sends percentage as value followed by percent', async () => {
    vi.mocked(apiService.calculate).mockResolvedValue({ ...record, operation: 'percentage', operands: [200, 15], result: 30 });
    const user = userEvent.setup();
    renderPage();

    for (const digit of ['2', '0', '0']) await user.click(screen.getByRole('button', { name: digit }));
    await user.click(screen.getByRole('switch', { name: 'Mostrar operações avançadas' }));
    await user.click(screen.getByRole('button', { name: 'Porcentagem' }));
    await user.click(screen.getByRole('button', { name: '1' }));
    await user.click(screen.getByRole('button', { name: '5' }));
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    await waitFor(() => expect(apiService.calculate).toHaveBeenCalledWith({ operation: 'percentage', operands: [200, 15] }));
  });

  it('does not call the API without an operation', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Calcular' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Escolha uma operação');
    expect(apiService.calculate).not.toHaveBeenCalled();
  });

  it('shows a safe domain error from the API', async () => {
    vi.mocked(apiService.calculate).mockRejectedValue({ status: 422, message: 'database internals' });
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: '8' }));
    await user.click(screen.getByRole('button', { name: 'Divisão' }));
    await user.click(screen.getByRole('button', { name: '0' }));
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível calcular');
    expect(screen.getByRole('alert')).toHaveTextContent('Expressão inválida');
    expect(screen.queryByText('database internals')).not.toBeInTheDocument();
  });

  it('prevents a second submit while a calculation is pending', async () => {
    let finishCalculation: ((value: typeof record) => void) | undefined;
    vi.mocked(apiService.calculate).mockImplementation(() => new Promise((resolve) => { finishCalculation = resolve; }));
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: '2' }));
    await user.click(screen.getByRole('button', { name: 'Adição' }));
    await user.click(screen.getByRole('button', { name: '3' }));
    const submit = screen.getByRole('button', { name: 'Calcular' });
    await user.click(submit);
    expect(screen.getByRole('button', { name: 'Calcular' })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Calculando');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));
    expect(apiService.calculate).toHaveBeenCalledTimes(1);

    finishCalculation?.(record);
    await waitFor(() => expect(screen.getByText('5')).toBeInTheDocument());
  });

  it('supports keyboard entry, operation, Enter, and Escape', async () => {
    vi.mocked(apiService.calculate).mockResolvedValue(record);
    renderPage();
    await userEvent.keyboard('2+3{Enter}');

    await waitFor(() => expect(apiService.calculate).toHaveBeenCalledWith({ operation: 'add', operands: [2, 3] }));
    await userEvent.keyboard('{Escape}');
    expect(screen.getByLabelText('Visor da calculadora')).toHaveTextContent('0');
  });

  it('only reveals operations supported by the API in advanced mode', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('switch', { name: 'Mostrar operações avançadas' }));
    expect(screen.getByRole('button', { name: 'Exponenciação' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Raiz quadrada' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Porcentagem' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Seno' })).not.toBeInTheDocument();
  });
});
