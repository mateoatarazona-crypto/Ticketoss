#!/bin/bash

# Script de despliegue para Netlify
echo "🚀 Preparando Ticketoss para despliegue en Netlify..."

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: No se encontró package.json. Asegúrate de estar en el directorio del proyecto."
    exit 1
fi

# Instalar dependencias
echo "📦 Instalando dependencias..."
pnpm install

# Ejecutar linting
echo "🔍 Ejecutando linting..."
pnpm lint

# Ejecutar tests
echo "🧪 Ejecutando tests..."
pnpm test

# Build del proyecto
echo "🏗️  Construyendo proyecto para producción..."
pnpm build

if [ $? -eq 0 ]; then
    echo "✅ Build exitoso!"
    echo ""
    echo "📋 Próximos pasos para desplegar en Netlify:"
    echo "1. Sube tu código a GitHub/GitLab/Bitbucket"
    echo "2. Ve a https://app.netlify.com"
    echo "3. Conecta tu repositorio"
    echo "4. Configura las variables de entorno (ver DEPLOYMENT.md)"
    echo "5. Configura una base de datos PostgreSQL en producción"
    echo "6. Ejecuta las migraciones y seed"
    echo ""
    echo "📖 Lee DEPLOYMENT.md para instrucciones detalladas"
else
    echo "❌ Error en el build. Revisa los errores arriba."
    exit 1
fi
