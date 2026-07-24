'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

/**
 * Eliminacion de cuenta.
 *
 * En esta version es una simulacion: se muestra el flujo completo pero no se
 * borra nada. Borrar de verdad exige la clave de servicio en el servidor
 * (auth.admin.deleteUser), y esta version no expone esa operacion.
 * El aviso lo dice de forma explicita para no enganar a quien lo pulse.
 */
export function DangerZone() {
  const [open, setOpen] = useState(false);
  const [simulated, setSimulated] = useState(false);

  return (
    <div className="space-y-3">
      <p className="text-sm text-brand-600">
        Al eliminar la cuenta se borrarian tu perfil, tus productos y todo el historial de conteos.
      </p>

      <Alert tone="info" title="Funcion simulada">
        En esta version la eliminacion no se ejecuta: no se borra ningun dato. El flujo esta
        preparado para conectarlo con la operacion real cuando se implemente.
      </Alert>

      {simulated ? (
        <Alert tone="success" title="Simulacion completada">
          Aqui es donde se lanzaria el borrado definitivo. Tus datos siguen intactos.
        </Alert>
      ) : null}

      <Button variant="danger" onClick={() => setOpen(true)}>
        <Trash2 aria-hidden="true" className="size-4" />
        Eliminar mi cuenta
      </Button>

      <ConfirmDialog
        open={open}
        title="Eliminar la cuenta?"
        description="Simulacion: no se borrara ningun dato. En la version final esta accion seria irreversible."
        confirmLabel="Entiendo, continuar"
        onConfirm={() => {
          setSimulated(true);
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />
    </div>
  );
}
