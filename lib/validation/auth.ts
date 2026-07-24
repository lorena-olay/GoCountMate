import { z } from 'zod';

const email = z.email('Introduce un correo electronico valido').max(255);

const password = z
  .string()
  .min(8, 'La contrasena debe tener al menos 8 caracteres')
  .max(72, 'La contrasena no puede superar los 72 caracteres');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Introduce tu contrasena'),
});

export const registerSchema = z.object({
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
  email,
  password,
});

export const forgotPasswordSchema = z.object({ email });

export const updatePasswordSchema = z
  .object({
    password,
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Las contrasenas no coinciden',
    path: ['confirmPassword'],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
