# Ticketoss

Ticketoss es una plataforma de descubrimiento de eventos construida con Next.js App Router, Server Components y Stripe Checkout.

## Características clave

- Hero carousel accesible (APG) con navegación por teclado, indicadores y animaciones sutiles.
- Motor de búsqueda facetado con filtros por texto, ciudad, tags y rango de fechas preparado para Algolia.
- Rutas de API para eventos destacados, detalle, organizadores populares y creación de sesiones de checkout.
- Server Actions para CRUD y panel admin de eventos (crear/editar/eliminar), subida de imágenes y revalidación por tags.
- Integra Prisma + PostgreSQL con seed de datos realistas (~20 eventos / 5 organizadores / venues).
- Componentes UI con shadcn/ui + Tailwind tokens personalizados, micro-animaciones con Framer Motion.
- OG Images dinámicas con `@vercel/og`, middleware para locale `en/es` y pruebas (Vitest + axe-playwright).

## Requisitos previos

- Node.js 18+
- pnpm `>=8`
- PostgreSQL (local o remoto)
- Stripe account (para probar checkout)

## Configuración

1. Instala dependencias:

   ```bash
   pnpm install
   ```

2. Crea el archivo `.env` usando la plantilla:

   ```bash
   cp .env.example .env
   ```

   Completa `DATABASE_URL`, credenciales de Stripe y secretos de NextAuth.

3. Genera el cliente de Prisma y aplica el esquema:

   ```bash
   pnpm db:generate
   pnpm db:push
   ```

4. Alimenta la base de datos con datos de ejemplo:

   ```bash
   pnpm seed
   ```

5. Arranca el entorno de desarrollo:

   ```bash
   pnpm dev
   ```

   La app estará disponible en `http://localhost:3000`.

## Scripts útiles

- `pnpm checks` – ejecuta linting, typecheck y tests.
- `pnpm test` / `pnpm test:watch` – tests unitarios con Vitest.
- `pnpm test:coverage` – reporte de cobertura v8.
- `pnpm playwright` – test de accesibilidad E2E (requiere servidor en marcha y `pnpm exec playwright install`).
- `pnpm db:migrate` – crea una migración nueva durante el desarrollo.
- `pnpm db:studio` – abre Prisma Studio.
- `pnpm dev --turbo` – arranca app (panel admin disponible en `/admin`).

## Tests de accesibilidad

El repositorio incluye un ejemplo con `@axe-core/playwright` (`tests/e2e/accessibility.spec.ts`). Lanza el servidor (`pnpm dev`) y ejecuta `pnpm playwright` para validar que la home no tenga violaciones críticas.

## Stripe Checkout

El endpoint `POST /api/checkout` genera sesiones de Stripe. Durante desarrollo usa claves `sk_test` y el webhook se maneja en `app/api/webhooks/stripe/route.ts`. Recuerda exponer tu servidor (`stripe listen --forward-to localhost:3000/api/webhooks/stripe`) si deseas probar el flujo completo.

## Internacionalización básica

`middleware.ts` detecta prefijos `/en` y `/es`, reescribe la ruta y propaga el locale en la cabecera `x-ticketoss-locale`. Puedes usar esa cabecera para ajustar copy o formatos en el futuro.

## Deployment

- Configura las variables de entorno en tu plataforma (Vercel, Railway, etc.).
- Ejecuta los scripts `pnpm db:generate` y `pnpm db:migrate` en el pipeline de build.
- Recuerda provisionar el webhook de Stripe en producción.

### Netlify

1. Instala la CLI si aún no la tienes: `npm i -g netlify-cli`.
2. Ejecuta `netlify init` dentro del repo y vincula el sitio con tu cuenta.
3. Define las variables de entorno en Netlify (Dashboard → Site configuration → Environment variables) usando `.env.example` como guía.
4. Netlify detectará `pnpm build` gracias a `netlify.toml` y el plugin oficial `@netlify/plugin-nextjs`.
5. Para un deploy inmediato desde la CLI usa `netlify deploy --build --prod`.

¡Listo! Ticketoss está lista para explorar eventos con una experiencia pulida para usuarios, organizadores y equipos técnicos.
