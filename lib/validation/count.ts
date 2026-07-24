import { z } from 'zod';
import { MAX_COUNT, MIN_COUNT } from '@/lib/counting';

export const uuid = z.uuid('Identificador no valido');

/** Cuerpo aceptado por POST /api/detect. */
export const detectRequestSchema = z.object({
  imageUrl: z.string().min(1, 'Falta la imagen a analizar'),
  productId: uuid.optional(),
});

export type DetectRequestInput = z.infer<typeof detectRequestSchema>;

/** Conteo listo para guardarse en el historial. */
export const inventoryCountSchema = z.object({
  productId: uuid,
  imageUrl: z.string().trim().max(2048).nullable().default(null),
  estimatedCount: z.coerce
    .number<string | number>()
    .int('La cantidad estimada debe ser un numero entero')
    .min(MIN_COUNT, 'La cantidad estimada no puede ser negativa')
    .max(MAX_COUNT, `La cantidad estimada no puede superar ${MAX_COUNT}`),
  confirmedCount: z.coerce
    .number<string | number>()
    .int('La cantidad debe ser un numero entero')
    .min(MIN_COUNT, 'La cantidad no puede ser negativa')
    .max(MAX_COUNT, `La cantidad no puede superar ${MAX_COUNT}`),
  confidence: z
    .union([z.literal(''), z.coerce.number<string | number>()])
    .transform((value) => (value === '' ? null : value))
    .refine((value) => value === null || (value >= 0 && value <= 1), {
      message: 'La confianza debe estar entre 0 y 1',
    }),
  notes: z
    .string()
    .trim()
    .max(500, 'Las notas no pueden superar los 500 caracteres')
    .transform((value) => (value === '' ? null : value)),
});

export type InventoryCountFormValues = z.input<typeof inventoryCountSchema>;
export type InventoryCountInput = z.output<typeof inventoryCountSchema>;

export const inventoryFilterSchema = z.object({
  query: z.string().trim().max(120).optional(),
  productId: z.union([uuid, z.literal('')]).optional(),
  from: z.union([z.iso.date(), z.literal('')]).optional(),
  to: z.union([z.iso.date(), z.literal('')]).optional(),
});

export type InventoryFilterInput = z.infer<typeof inventoryFilterSchema>;
