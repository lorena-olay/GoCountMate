import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

function setup(overrides: Partial<Parameters<typeof ConfirmDialog>[0]> = {}) {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();

  render(
    <ConfirmDialog
      open
      title="Eliminar el producto?"
      description="Esta accion no se puede deshacer."
      confirmLabel="Si, eliminar"
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...overrides}
    />,
  );

  return { onConfirm, onCancel };
}

describe('ConfirmDialog (confirmacion antes de borrar)', () => {
  it('no ejecuta la accion hasta que se confirma explicitamente', async () => {
    const user = userEvent.setup();
    const { onConfirm } = setup();

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Si, eliminar' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('cancelar cierra sin ejecutar la accion', async () => {
    const user = userEvent.setup();
    const { onConfirm, onCancel } = setup();

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('la tecla Escape equivale a cancelar', async () => {
    const user = userEvent.setup();
    const { onConfirm, onCancel } = setup();

    await user.keyboard('{Escape}');

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('si la accion falla, muestra el motivo y el dialogo sigue abierto', async () => {
    const user = userEvent.setup();
    setup({
      onConfirm: () => {
        throw new Error('Este producto aparece en conteos del historial.');
      },
    });

    await user.click(screen.getByRole('button', { name: 'Si, eliminar' }));

    expect(await screen.findByText(/aparece en conteos del historial/)).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('el dialogo es un dialog accesible con titulo asociado', () => {
    setup();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Eliminar el producto?');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
  });
});
