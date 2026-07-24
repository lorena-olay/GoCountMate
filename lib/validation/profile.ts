import { z } from 'zod';

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Introduce tu nombre')
    .max(120, 'El nombre no puede superar los 120 caracteres'),
  storeName: z
    .string()
    .trim()
    .min(2, 'Introduce el nombre de la tienda')
    .max(120, 'El nombre no puede superar los 120 caracteres'),
});

export type ProfileInput = z.infer<typeof profileSchema>;
