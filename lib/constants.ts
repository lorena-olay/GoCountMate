/**
 * Catalogo de categorias por vertical.
 *
 * El primer nicho son las tiendas de suplementos deportivos. Las categorias
 * viven aqui y no en la base de datos (la columna es texto libre) para poder
 * anadir otro tipo de tienda sin migraciones.
 */

export interface StoreVertical {
  id: string;
  label: string;
  categories: readonly string[];
}

export const STORE_VERTICALS: readonly StoreVertical[] = [
  {
    id: 'sports-supplements',
    label: 'Suplementos deportivos',
    categories: [
      'Proteinas',
      'Creatina',
      'Pre-entreno',
      'Aminoacidos',
      'Vitaminas y minerales',
      'Omega y salud',
      'Barritas y snacks',
      'Bebidas',
      'Accesorios',
      'Otros',
    ],
  },
];

export const DEFAULT_VERTICAL_ID = 'sports-supplements';

export function getVertical(id: string = DEFAULT_VERTICAL_ID): StoreVertical {
  return STORE_VERTICALS.find((vertical) => vertical.id === id) ?? STORE_VERTICALS[0];
}

/** Categorias que ofrece el formulario de producto. */
export const PRODUCT_CATEGORIES = getVertical().categories;

export const APP_NAME = 'GoCountMate';

export const CURRENT_PLAN = {
  name: 'GoCountMate Pro',
  status: 'Prueba gratuita',
  description: 'Conteos ilimitados, historial completo y exportacion a CSV.',
  features: [
    'Conteos asistidos por camara sin limite',
    'Historial centralizado y exportable',
    'Catalogo de productos propio',
    'Soporte por correo electronico',
  ],
} as const;

/** Rutas privadas: el middleware exige sesion para todas ellas. */
export const PROTECTED_ROUTES = [
  '/dashboard',
  '/productos',
  '/conteo',
  '/inventarios',
  '/ajustes',
] as const;

export const STORAGE_BUCKET = 'count-images';
