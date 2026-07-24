import { z } from 'zod';

/**
 * Los formularios envian siempre cadenas. Estos helpers convierten los campos
 * opcionales vacios en null, que es lo que espera la base de datos.
 */
const optionalBarcode = z
  .string()
  .trim()
  .max(60, 'El codigo de barras no puede superar los 60 caracteres')
  .refine((value) => value === '' || value.length >= 6, {
    message: 'El codigo de barras debe tener al menos 6 caracteres',
  })
  .transform((value) => (value === '' ? null : value));

const optionalExpectedStock = z
  .union([z.literal(''), z.coerce.number<string | number>()])
  .transform((value) => (value === '' ? null : value))
  .refine((value) => value === null || Number.isInteger(value), {
    message: 'El stock esperado debe ser un numero entero',
  })
  .refine((value) => value === null || (value >= 0 && value <= 1000000), {
    message: 'El stock esperado debe estar entre 0 y 1.000.000',
  });

const optionalImageUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => value === '' || /^https?:\/\//.test(value), {
    message: 'La direccion de la imagen debe empezar por http:// o https://',
  })
  .transform((value) => (value === '' ? null : value));

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(120, 'El nombre no puede superar los 120 caracteres'),
  brand: z
    .string()
    .trim()
    .min(1, 'Indica la marca del producto')
    .max(80, 'La marca no puede superar los 80 caracteres'),
  sku: z
    .string()
    .trim()
    .min(1, 'Indica el SKU')
    .max(60, 'El SKU no puede superar los 60 caracteres'),
  category: z
    .string()
    .trim()
    .min(2, 'Selecciona una categoria')
    .max(60, 'La categoria no puede superar los 60 caracteres'),
  barcode: optionalBarcode,
  expectedStock: optionalExpectedStock,
  imageUrl: optionalImageUrl,
});

/** Lo que rellena el usuario en el formulario, antes de transformar. */
export type ProductFormValues = z.input<typeof productSchema>;
/** Lo que se guarda, ya normalizado. */
export type ProductInput = z.output<typeof productSchema>;

export const productFilterSchema = z.object({
  query: z.string().trim().max(120).optional(),
  category: z.string().trim().max(60).optional(),
});

export type ProductFilterInput = z.infer<typeof productFilterSchema>;
