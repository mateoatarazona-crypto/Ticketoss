# 🚀 Guía de Despliegue en Netlify - Ticketoss

## 📋 Prerrequisitos

1. **Cuenta de Netlify**: Regístrate en [netlify.com](https://netlify.com)
2. **Base de datos PostgreSQL**: Configura una en producción
3. **Cuenta de Stripe** (opcional): Para funcionalidad de pagos

## 🗄️ Configuración de Base de Datos

### Opciones Recomendadas:

1. **Supabase** (Recomendado)
   - Ve a [supabase.com](https://supabase.com)
   - Crea un nuevo proyecto
   - Copia la URL de conexión

2. **Railway**
   - Ve a [railway.app](https://railway.app)
   - Crea un servicio PostgreSQL
   - Obtén la URL de conexión

3. **Neon**
   - Ve a [neon.tech](https://neon.tech)
   - Crea una base de datos
   - Obtén la URL de conexión

## 🔧 Pasos para Desplegar

### 1. Preparar el Repositorio

```bash
# Asegúrate de que tu código esté en GitHub/GitLab/Bitbucket
git add .
git commit -m "Preparar para despliegue en Netlify"
git push origin main
```

### 2. Conectar con Netlify

1. Ve a [app.netlify.com](https://app.netlify.com)
2. Haz clic en "New site from Git"
3. Conecta tu repositorio
4. Configura las siguientes opciones:
   - **Build command**: `pnpm build`
   - **Publish directory**: `.next`
   - **Node version**: `18`

### 3. Configurar Variables de Entorno

En Netlify Dashboard → Site settings → Environment variables:

```
DATABASE_URL=postgresql://username:password@host:port/database
DIRECT_DATABASE_URL=postgresql://username:password@host:port/database
NEXTAUTH_URL=https://tu-sitio.netlify.app
NEXTAUTH_SECRET=tu-secret-super-seguro-aqui
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_DEFAULT=price_123
```

### 4. Configurar Base de Datos

Una vez que tengas la URL de la base de datos:

1. Ejecuta las migraciones:
   ```bash
   pnpm db:migrate
   ```

2. Pobla la base de datos:
   ```bash
   pnpm seed
   ```

### 5. Desplegar

1. Haz clic en "Deploy site" en Netlify
2. Espera a que se complete el build
3. Tu sitio estará disponible en `https://tu-sitio.netlify.app`

## 🔄 Comandos Útiles

```bash
# Build local para probar
pnpm build

# Iniciar servidor de producción local
pnpm start

# Verificar linting
pnpm lint

# Ejecutar tests
pnpm test
```

## 🐛 Solución de Problemas

### Error de Build
- Verifica que todas las dependencias estén en `package.json`
- Asegúrate de que las variables de entorno estén configuradas

### Error de Base de Datos
- Verifica que la URL de conexión sea correcta
- Asegúrate de que la base de datos esté accesible desde internet

### Error de Imágenes
- Las imágenes de `loremflickr.com` y `picsum.photos` ya están configuradas en `next.config.ts`

## 📱 Funcionalidades Disponibles

- ✅ Página principal con eventos destacados
- ✅ Sistema de filtros y búsqueda
- ✅ Grid de eventos con paginación
- ✅ Páginas de detalle de eventos
- ✅ Sección de organizadores populares
- ✅ APIs REST funcionales
- ✅ Sistema de autenticación (NextAuth)
- ✅ Integración con Stripe (configuración requerida)

## 🔒 Seguridad

- Las variables de entorno están protegidas en Netlify
- Las claves de Stripe deben ser de producción (`sk_live_`, `pk_live_`)
- El secreto de NextAuth debe ser único y seguro

## 📞 Soporte

Si tienes problemas con el despliegue:
1. Revisa los logs de build en Netlify
2. Verifica las variables de entorno
3. Asegúrate de que la base de datos esté configurada correctamente
