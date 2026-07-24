# GoCountMate

**Cuenta tu inventario en minutos, no en horas.**

Aplicación web B2B que ayuda a las tiendas pequeñas a inventariar su stock con la cámara del móvil: el sistema propone una cantidad a partir de una foto y la persona la revisa, la corrige si hace falta y la confirma. El primer nicho son las **tiendas de suplementos deportivos**, pero la arquitectura permite añadir otros verticales sin migraciones.

> **Estado de la detección automática:** esta versión **no incluye un modelo de IA entrenado**. El conteo lo produce `MockDetectionService`, que devuelve un resultado plausible y determinista. Toda la arquitectura está preparada para enchufar un servicio YOLO real cambiando una variable de entorno. Ver [Integrar YOLO](#pasos-futuros-integrar-yolo).

---

## Índice

- [Capturas](#capturas)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Configuración de Supabase](#configuración-de-supabase)
- [Ejecución local](#ejecución-local)
- [Datos de demostración](#datos-de-demostración)
- [Tests](#tests)
- [Despliegue en Vercel](#despliegue-en-vercel)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Decisiones de diseño](#decisiones-de-diseño)
- [Limitaciones actuales](#limitaciones-actuales)
- [Pasos futuros: integrar YOLO](#pasos-futuros-integrar-yolo)

---

## Capturas

<!-- Sustituye estos marcadores por capturas reales (docs/screenshots/). -->

| Pantalla | Captura |
| --- | --- |
| Landing | _Pendiente: `docs/screenshots/landing.png`_ |
| Panel | _Pendiente: `docs/screenshots/dashboard.png`_ |
| Flujo de conteo (móvil) | _Pendiente: `docs/screenshots/conteo.png`_ |
| Historial de inventarios | _Pendiente: `docs/screenshots/inventarios.png`_ |

---

## Requisitos

- **Node.js 20.9 o superior** (probado con 22.x)
- **npm 10 o superior**
- Una cuenta de [Supabase](https://supabase.com) con un proyecto creado
- Para los tests end to end: navegadores de Playwright

Comprueba tu versión:

```bash
node -v
npm -v
```

---

## Instalación

```bash
git clone https://github.com/lorena-olay/GoCountMate.git
cd GoCountMate
npm install
```

Copia el fichero de variables de entorno:

```bash
cp .env.example .env.local
```

---

## Configuración de Supabase

### 1. Crear el proyecto

Crea un proyecto en [supabase.com/dashboard](https://supabase.com/dashboard). Anota la región y la contraseña de la base de datos.

### 2. Copiar las credenciales

En **Project Settings → API** (o *Data API*) encontrarás:

| Valor en Supabase | Variable en `.env.local` |
| --- | --- |
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` |
| `anon` `public` key | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| `service_role` key | `SUPABASE_SERVICE_ROLE_KEY` |

`.env.local` queda así:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://tuproyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> La `service_role` key se salta Row Level Security. Úsala solo en el servidor y **nunca** la subas al repositorio. `.env.local` está en `.gitignore`.

### 3. Aplicar las migraciones

Abre **SQL Editor** en el panel de Supabase y ejecuta, **en este orden**, el contenido de:

1. `supabase/migrations/0001_initial_schema.sql` — tablas, índices, validaciones, RLS y políticas
2. `supabase/migrations/0002_storage.sql` — bucket privado `count-images` y sus políticas

Si prefieres la CLI de Supabase:

```bash
npx supabase link --project-ref <tu-project-ref>
npx supabase db push
```

### 4. Configurar las URL de redirección

En **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` (en producción, tu dominio de Vercel)
- **Redirect URLs:** añade `http://localhost:3000/auth/callback` y `https://tu-dominio.vercel.app/auth/callback`

Sin esto, los enlaces de confirmación de cuenta y de recuperación de contraseña no funcionan.

### 5. Confirmación de correo (opcional, recomendado en desarrollo)

En **Authentication → Sign In / Providers → Email**, desactiva *Confirm email* para poder registrarte y entrar sin abrir el buzón. La aplicación soporta ambos modos: si la confirmación está activa, el registro muestra el aviso correspondiente.

---

## Ejecución local

```bash
npm run dev
```

Abre <http://localhost:3000>.

Comandos disponibles:

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm start` | Sirve la compilación de producción |
| `npm run lint` | ESLint sobre todo el proyecto |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Tests unitarios (Vitest) |
| `npm run test:watch` | Vitest en modo observación |
| `npm run test:e2e` | Tests end to end (Playwright) |
| `npm run seed` | Carga los datos de demostración |

---

## Datos de demostración

Para probar la aplicación sin registrar nada a mano:

```bash
npm run seed
```

Crea (o reutiliza) un usuario de prueba con **cinco productos** de suplementos y **doce conteos históricos** con cantidades y niveles de confianza variados, incluidos algunos por debajo del 70 % para ver los avisos.

Credenciales por defecto:

```
Correo:     demo@gocountmate.app
Contraseña: GoCountMate2026!
```

Se pueden cambiar con `SEED_EMAIL` y `SEED_PASSWORD`. El script es idempotente: borra los datos previos de ese usuario antes de insertar. Requiere `SUPABASE_SERVICE_ROLE_KEY` y está pensado **solo para entornos de desarrollo**.

---

## Tests

### Unitarios (Vitest)

```bash
npm test
```

Cubren:

| Área | Fichero |
| --- | --- |
| Cálculo de diferencia estimado/confirmado, umbral de confianza, entrada manual | `tests/unit/counting.test.ts` |
| Validación de productos (Zod) | `tests/unit/product-validation.test.ts` |
| Validación de inventarios: negativos, decimales, confianza fuera de rango | `tests/unit/count-validation.test.ts` |
| Contrato del proveedor de detección (respuestas inválidas o incompletas) | `tests/unit/detection-schema.test.ts` |
| Timeouts (`withTimeout`) | `tests/unit/async.test.ts` |
| Diálogo de confirmación antes de borrar | `tests/unit/confirm-dialog.test.tsx` |
| Servicio mock de detección y adaptador YOLO | `tests/unit/mock-detection-service.test.ts` |
| Creación y edición de productos, errores de SKU duplicado y de borrado | `tests/unit/products-repository.test.ts` |
| Guardado de un conteo, filtros del historial, indicadores del panel | `tests/unit/inventory-repository.test.ts` |
| Corrección manual de la cantidad (componente) | `tests/unit/count-adjuster.test.tsx` |
| Exportación CSV, escapado e inyección de fórmulas | `tests/unit/csv.test.ts` |
| Validación de imágenes y rutas de almacenamiento | `tests/unit/image-validation.test.ts` |
| Protección de rutas privadas | `tests/unit/route-protection.test.ts` |

Los tests de acceso a datos usan un cliente de Supabase falso (`tests/helpers/supabase-mock.ts`), así que **no necesitan un proyecto real ni conexión a internet**.

### End to end (Playwright)

La primera vez, instala los navegadores:

```bash
npx playwright install chromium
```

Después:

```bash
npm run test:e2e
```

Playwright levanta el servidor de desarrollo automáticamente. Los tests incluidos **no requieren credenciales reales de Supabase**: sin cookie de sesión el middleware redirige sin salir a la red. Cubren:

- La landing muestra el mensaje, los beneficios y los tres pasos, y sus enlaces llevan a registro y a login.
- Las seis rutas privadas redirigen a `/login`, conservando el destino en el parámetro `next`.
- `/api/detect` responde `401` sin sesión.
- Ninguna pantalla pública genera desplazamiento horizontal a 360 px de ancho.

- Auditoría de **accesibilidad** con axe-core (WCAG 2.0 A/AA) sobre las pantallas públicas, en escritorio y a 360 px: cualquier violación `serious` o `critical` hace fallar la suite.

Se ejecutan en dos perfiles: `mobile-chrome` (Pixel 7) y `desktop-chrome`.

Si tu entorno no puede descargar navegadores, apunta a un Chromium ya instalado:

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE=/ruta/a/chromium npm run test:e2e
```

#### Flujo completo autenticado

`tests/e2e/full-flow.spec.ts` cubre el recorrido entero: login → crear producto → foto → análisis mock → corrección manual → confirmación → historial → exportación CSV → limpieza de datos → logout, más el caso negativo del SKU duplicado. Necesita un proyecto Supabase **de desarrollo** con las migraciones aplicadas:

```bash
NEXT_PUBLIC_SUPABASE_URL=...        # proyecto real de desarrollo
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
E2E_EMAIL=demo@gocountmate.app      # por ejemplo, el usuario del seed
E2E_PASSWORD=GoCountMate2026!
npm run test:e2e -- tests/e2e/full-flow.spec.ts
```

Sin esas variables la suite **se omite** (no finge pasar). Crea sus datos con un prefijo único por ejecución y los elimina al terminar.

### Verificación de Row Level Security

`supabase/rls_verification.sql` demuestra de forma reproducible que un usuario no puede ver, insertar, modificar ni borrar datos de otro, que `user_id` no puede falsificarse y que el rol anónimo no ve nada. Ejecútalo en el SQL Editor de un proyecto de **desarrollo**: simula usuarios con `set local role` + `request.jwt.claims` (lo mismo que hace PostgREST), lanza excepción con el detalle si alguna política falla e imprime `OK` por cada comprobación. Todo dentro de una transacción que hace `rollback`: no deja datos.

---

## Quality Gate

Antes de hacer merge, deben pasar **todos** estos comandos:

```bash
npm run lint
npm run typecheck
npm run test        # alias: npm run test:unit
npm run test:e2e
npm run build
```

El workflow de GitHub Actions (`.github/workflows/ci.yml`) ejecuta exactamente esta batería en cada push a `main` y en cada pull request: instalación limpia con caché de npm, lint, typecheck, tests unitarios y build en un job, y los E2E (con Chromium de Playwright) en otro. **No necesita secretos**: los E2E incluidos funcionan con placeholders. Si algún día se añade la suite `full-flow` al CI, habrá que configurar como secrets `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `E2E_EMAIL` y `E2E_PASSWORD` de un proyecto de desarrollo.

---

## Despliegue en Vercel

1. Sube el repositorio a GitHub.
2. En [vercel.com/new](https://vercel.com/new), importa el repositorio. Vercel detecta Next.js automáticamente.
3. En **Settings → Environment Variables**, añade:

   | Variable | Entornos |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview, Development |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production, Preview, Development |
   | `SUPABASE_SERVICE_ROLE_KEY` | Production (solo si vas a ejecutar el seed) |
   | `NEXT_PUBLIC_SITE_URL` | Production → `https://tu-dominio.vercel.app` |

4. Despliega.
5. Vuelve a Supabase → **Authentication → URL Configuration** y añade el dominio de Vercel a *Site URL* y a *Redirect URLs* (`https://tu-dominio.vercel.app/auth/callback`).

Desde la CLI:

```bash
npm i -g vercel
vercel
vercel --prod
```

---

## Estructura del proyecto

```
app/                        Rutas (App Router)
├─ (auth)/                  Login, registro y recuperación
├─ (app)/                   Zona privada con barra lateral y navegación móvil
│  ├─ dashboard/
│  ├─ productos/
│  ├─ conteo/nuevo/
│  ├─ inventarios/
│  └─ ajustes/
├─ api/detect/              Endpoint de conteo automático
├─ auth/callback/           Canje del código de los correos de Supabase
└─ layout.tsx, page.tsx     Layout raíz y landing

components/
├─ ui/                      Botones, campos, tarjetas, modal, estados vacíos…
└─ layout/                  Barra lateral, navegación móvil, cabecera, logo

features/                   Lógica por dominio (UI + acciones + acceso a datos)
├─ auth/
├─ products/
├─ counting/
├─ inventory/
└─ settings/

lib/
├─ supabase/                Clientes (navegador, servidor, admin), storage, errores
├─ validation/              Esquemas Zod
├─ counting.ts              Reglas de negocio del conteo
├─ csv.ts                   Generación de CSV
├─ image.ts                 Validación de imágenes
└─ format.ts, forms.ts, utils.ts, constants.ts

services/detection/         Abstracción del servicio de detección
├─ types.ts                 Interfaz DetectionService
├─ mock-detection-service.ts
├─ yolo-detection-service.ts
└─ index.ts                 Selección de implementación

types/                      Tipos de dominio y de base de datos
hooks/                      Hooks reutilizables
tests/                      unit/, e2e/, helpers/
supabase/migrations/        SQL versionado
scripts/seed.ts             Datos de demostración
prototype/                  Prototipo original en Python (OpenCV + YOLOv8)
```

### Separación de responsabilidades

- **Páginas** (`app/`): carga de datos y composición. Sin lógica de negocio.
- **Features** (`features/`): cada dominio agrupa sus componentes, sus Server Actions y su `repository.ts`.
- **Repositorios**: reciben el cliente de Supabase como parámetro, así que la misma función sirve en el servidor, en el seed y en los tests.
- **Server Actions**: revalidan siempre la entrada con Zod y devuelven un `ActionResult` en lugar de lanzar, para que el formulario pueda mostrar el error.
- **`lib/`**: funciones puras, sin React ni Supabase, directamente testeables.

---

## Decisiones de diseño

**Paleta y tono.** Azul oscuro como color principal, blanco de fondo, azul claro para superficies, verde solo para resultados confirmados y rojo solo para errores. Sin degradados ni animaciones decorativas.

**Móvil primero.** Botones de 48–56 px de alto, navegación inferior al alcance del pulgar, y en el historial tarjetas en móvil en lugar de una tabla con desplazamiento horizontal.

**Accesibilidad.** Todos los campos tienen `<label>`; los botones de solo icono, nombre accesible; el estado nunca se comunica solo con color (los indicadores llevan icono y texto); foco visible en toda la aplicación; el modal atrapa el foco y lo devuelve al cerrarse; los pasos del procesado se anuncian con `aria-live`.

**La persona decide.** El aviso «La estimación automática puede contener errores» es permanente en la pantalla de revisión, y por debajo del 70 % de confianza aparece una alerta adicional. Se guardan tanto la cifra estimada como la confirmada, para poder medir después cuánto se desvía el sistema.

**Errores visibles.** Ningún fallo se traga en silencio: los errores de PostgreSQL se traducen a mensajes accionables (`lib/supabase/errors.ts`), igual que los de Supabase Auth (`features/auth/errors.ts`).

**Seguridad de los datos.** Row Level Security en las tres tablas: cada usuario solo ve lo suyo. El `INSERT` de conteos comprueba además que el producto referenciado pertenezca a quien lo inserta. El bucket de imágenes es privado y las rutas se firman en el servidor; `/api/detect` rechaza cualquier ruta que no esté dentro de la carpeta del propio usuario.

---

## Limitaciones actuales

- **El conteo no es real.** `MockDetectionService` deriva un número del hash de la ruta de la imagen. Es determinista y plausible, pero no mira la foto.
- **Eliminar la cuenta está simulado.** El flujo completo existe y lo indica de forma explícita, pero no borra datos: hacerlo requiere `auth.admin.deleteUser` desde el servidor.
- **Sin pagos.** El plan «GoCountMate Pro — Prueba gratuita» es informativo.
- **Un usuario por tienda.** No hay equipos ni roles: la columna «Usuario» del historial muestra siempre al propietario de la cuenta.
- **Un producto con historial no se puede borrar.** La clave foránea usa `ON DELETE RESTRICT` para no perder conteos. La interfaz lo explica al intentarlo.
- **Las unidades del panel se suman en la aplicación.** Suficiente para el volumen de una tienda pequeña; con un historial muy grande convendría una vista agregada en la base de datos.
- **El historial no está paginado.** Los filtros por fecha y producto acotan la consulta, pero no hay paginación.
- **La búsqueda por texto del historial se filtra en memoria**, porque afecta a columnas de la tabla relacionada.
- **Sin modo offline.** Hacer un conteo requiere conexión.
- **`/api/detect` no tiene rate limiting propio.** Con el mock es irrelevante; antes de conectar un proveedor de pago conviene añadir un límite por usuario.
- **El logging escribe JSON por consola** (lo que recogen Vercel y cualquier agregador). `lib/logger.ts` tiene un único punto de salida (`deliver`) pensado para enchufar Sentry u otra plataforma sin tocar el resto del código.

---

## Pasos futuros: integrar YOLO

La aplicación nunca habla con un modelo: habla con la interfaz `DetectionService` (`services/detection/types.ts`).

```ts
interface DetectionService {
  detectProducts(imageUrl: string, options?: DetectionOptions): Promise<DetectionResult>;
}
```

El plan es dejar el modelo **fuera** de la aplicación, en un servicio HTTP propio. Así el despliegue en Vercel sigue sin necesitar Python ni GPU.

1. **Levanta el servicio de inferencia.** Por ejemplo FastAPI + `ultralytics`, que es justo lo que ya hace el prototipo de `prototype/main.py`. Expón un `POST /detect` que reciba `{ imageUrl }` y devuelva `{ count, confidence, boxes }`.
2. **Entrena o afina el modelo** con fotos reales de estanterías de suplementos. Fuera del alcance de esta versión.
3. **Completa el adaptador.** En `services/detection/yolo-detection-service.ts` está el esqueleto de la llamada, comentado y listo para descomentar.
4. **Configura el entorno:**

   ```bash
   DETECTION_PROVIDER=yolo
   YOLO_API_URL=https://tu-servicio-de-inferencia
   YOLO_API_KEY=...
   ```

5. **Nada más.** `services/detection/index.ts` elige la implementación; el endpoint `/api/detect`, el asistente de conteo y la interfaz no cambian. Los tests del mock siguen sirviendo como contrato.

La infraestructura defensiva ya está colocada, pensada para un proveedor real:

- **Contrato verificado en las dos fronteras.** `detectionResultSchema` (`services/detection/schema.ts`) valida lo que devuelve el proveedor en `/api/detect` (502 si no lo cumple) y lo que llega al navegador en el asistente. Un proveedor que responda con conteos negativos, confianza fuera de 0–1 o respuestas incompletas falla de forma explícita, nunca silenciosa.
- **Timeouts en toda la cadena.** El endpoint corta al proveedor a los 20 s (configurable con `DETECTION_TIMEOUT_MS`, responde 504) y el asistente aborta la petición a los 30 s; en ambos casos el usuario puede reintentar.
- **Rutas de imagen selladas.** `/api/detect` solo acepta rutas con la forma exacta `<user_id>/<fichero>.<ext>` (`isValidStorageImagePath`): ni `..`, ni subcarpetas, ni carpetas de otros usuarios.
- **Errores con rastro.** Los fallos del proveedor, los timeouts y los resultados inválidos quedan registrados vía `lib/logger.ts` sin datos sensibles.

El campo `detections` del resultado ya viaja hasta el cliente, así que dibujar las cajas sobre la foto sería el siguiente paso natural una vez las coordenadas sean reales.

---

## El prototipo original

`prototype/` conserva la primera versión: un script de Python con OpenCV y YOLOv8 que abría la webcam y contaba botellas en tiempo real. Sigue siendo la referencia de cómo debería comportarse el servicio de detección real.

```bash
cd prototype
pip install ultralytics opencv-python
python main.py
```

---

## Licencia

MIT. Ver [LICENSE](LICENSE).
