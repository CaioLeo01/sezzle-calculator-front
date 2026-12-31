import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './button/Button';
import { Card } from './card/Card';
import { Toggle } from './toggle/Toggle';
import { Typography } from './typography/Typography';

describe('Sezzle design system components', () => {
  it('renders button variants with native disabled behavior', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button disabled onClick={onClick} variant="primary">Calcular</Button>);

    const button = screen.getByRole('button', { name: 'Calcular' });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders semantic card and typography variants', () => {
    render(
      <Card aria-label="Resumo" variant="action">
        <Typography as="h2" variant="title">Resultado</Typography>
      </Card>,
    );

    expect(screen.getByRole('region', { name: 'Resumo' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Resultado', level: 2 })).toBeInTheDocument();
  });

  it('exposes toggle state to assistive technology and changes it on interaction', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Toggle checked={false} label="Mostrar operações avançadas" onChange={onChange} />);

    const toggle = screen.getByRole('switch', { name: 'Mostrar operações avançadas' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    await user.click(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
  });
});
