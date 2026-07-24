import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CountAdjuster } from '@/features/counting/CountAdjuster';
import { MAX_COUNT } from '@/lib/counting';

/** El componente es controlado, asi que el test aporta el estado. */
function Harness({ initial = 12 }: { initial?: number }) {
  const [value, setValue] = useState(initial);

  return (
    <>
      <CountAdjuster value={value} onChange={setValue} />
      <output data-testid="valor">{value}</output>
    </>
  );
}

function getField() {
  return screen.getByLabelText('Cantidad confirmada');
}

describe('CountAdjuster (correccion manual)', () => {
  it('parte de la cantidad estimada', () => {
    render(<Harness initial={12} />);

    expect(getField()).toHaveValue('12');
  });

  it('suma y resta de una en una', async () => {
    const user = userEvent.setup();
    render(<Harness initial={12} />);

    await user.click(screen.getByRole('button', { name: 'Sumar una unidad' }));
    expect(screen.getByTestId('valor')).toHaveTextContent('13');

    await user.click(screen.getByRole('button', { name: 'Restar una unidad' }));
    await user.click(screen.getByRole('button', { name: 'Restar una unidad' }));
    expect(screen.getByTestId('valor')).toHaveTextContent('11');
  });

  it('permite escribir la cifra directamente', async () => {
    const user = userEvent.setup();
    render(<Harness initial={12} />);

    const field = getField();
    await user.clear(field);
    await user.type(field, '47');

    expect(screen.getByTestId('valor')).toHaveTextContent('47');
  });

  it('no baja de cero: el boton de restar se desactiva', async () => {
    const user = userEvent.setup();
    render(<Harness initial={1} />);

    const subtract = screen.getByRole('button', { name: 'Restar una unidad' });

    await user.click(subtract);
    expect(screen.getByTestId('valor')).toHaveTextContent('0');
    expect(subtract).toBeDisabled();
  });

  it('avisa cuando lo escrito no es una cantidad valida y no propaga el valor', async () => {
    const user = userEvent.setup();
    render(<Harness initial={12} />);

    const field = getField();
    await user.clear(field);
    await user.type(field, 'doce');

    expect(await screen.findByRole('alert')).toHaveTextContent(/numero entero/i);
    expect(field).toHaveAttribute('aria-invalid', 'true');
    // La cifra confirmada sigue siendo la ultima valida.
    expect(screen.getByTestId('valor')).toHaveTextContent('12');
  });

  it('restaura la ultima cifra valida al salir del campo', async () => {
    const user = userEvent.setup();
    render(<Harness initial={12} />);

    const field = getField();
    await user.clear(field);
    await user.tab();

    expect(field).toHaveValue('12');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('rechaza cifras por encima del maximo permitido', async () => {
    const user = userEvent.setup();
    render(<Harness initial={12} />);

    const field = getField();
    await user.clear(field);
    // Se pega de golpe: al teclear digito a digito se pasaria por cifras
    // intermedias que si son validas.
    await user.click(field);
    await user.paste(String(MAX_COUNT + 1));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByTestId('valor')).toHaveTextContent('12');
  });
});
