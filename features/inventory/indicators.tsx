import { AlertTriangle, ArrowDown, ArrowUp, Check } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { formatConfidence, formatDifference, isLowConfidence } from '@/lib/counting';

/**
 * Diferencia entre lo estimado y lo confirmado.
 * Lleva icono y signo ademas de color: el dato se entiende sin distinguir tonos.
 */
export function DifferenceBadge({ difference }: { difference: number }) {
  if (difference === 0) {
    return (
      <Badge tone="success">
        <Check aria-hidden="true" className="size-3.5" />
        Sin diferencia
      </Badge>
    );
  }

  const Icon = difference > 0 ? ArrowUp : ArrowDown;

  return (
    <Badge tone="warning">
      <Icon aria-hidden="true" className="size-3.5" />
      {formatDifference(difference)} unidades
      <span className="sr-only">
        {difference > 0
          ? ' mas de las que estimo el sistema'
          : ' menos de las que estimo el sistema'}
      </span>
    </Badge>
  );
}

/** Confianza de la estimacion. Por debajo del 70 % se marca como poco fiable. */
export function ConfidenceBadge({ confidence }: { confidence: number | null }) {
  const label = formatConfidence(confidence);

  if (label === null) {
    return <Badge tone="neutral">Sin dato de confianza</Badge>;
  }

  if (isLowConfidence(confidence)) {
    return (
      <Badge tone="warning">
        <AlertTriangle aria-hidden="true" className="size-3.5" />
        Confianza {label}
        <span className="sr-only"> (baja)</span>
      </Badge>
    );
  }

  return <Badge tone="brand">Confianza {label}</Badge>;
}
