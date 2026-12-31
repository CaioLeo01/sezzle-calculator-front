import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Toast } from './Toast';

describe('Toast', () => {
  afterEach(() => vi.useRealTimers());

  it('announces the default variant politely', () => {
    render(<Toast title="Calculando" message="Aguardando resposta da API." onClose={vi.fn()} />);

    expect(screen.getByRole('status')).toHaveTextContent('Calculando');
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });

  it('announces success as a status update', () => {
    render(<Toast variant="success" title="Cálculo salvo" message="Resultado 5." onClose={vi.fn()} />);

    expect(screen.getByRole('status')).toHaveTextContent('Resultado 5.');
  });

  it('announces errors assertively', () => {
    render(<Toast variant="error" title="Falha no cálculo" message="Tente novamente." onClose={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Falha no cálculo');
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
  });

  it('calls onClose from its accessible dismiss button', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<Toast title="Calculando" message="Aguardando resposta da API." onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Fechar notificação' }));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(220));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('automatically exits after five seconds', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<Toast title="Calculando" message="Aguardando resposta da API." onClose={onClose} />);

    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole('status').className).toContain('exiting');
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(220));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
