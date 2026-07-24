import { Check, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { CURRENT_PLAN } from '@/lib/constants';

export function PlanCard() {
  return (
    <div className="rounded-2xl border border-brand-200 bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Sparkles aria-hidden="true" className="size-5 text-brand-600" />
        <h3 className="text-lg font-semibold text-brand-900">{CURRENT_PLAN.name}</h3>
        <Badge tone="success">{CURRENT_PLAN.status}</Badge>
      </div>

      <p className="mt-2 text-sm text-brand-600">{CURRENT_PLAN.description}</p>

      <ul className="mt-4 space-y-2">
        {CURRENT_PLAN.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-brand-800">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success-600" />
            {feature}
          </li>
        ))}
      </ul>

      <p className="mt-4 text-xs text-brand-500">
        Los pagos todavia no estan integrados: durante la prueba no se cobra nada.
      </p>
    </div>
  );
}
