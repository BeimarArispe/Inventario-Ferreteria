# 07. Guía de Despliegue en la Nube (Vercel + Neon)

Esta guía explica los pasos exactos para pasar el proyecto de **desarrollo local (SQLite)** a **producción gratuita en la nube (Vercel + PostgreSQL en Neon)**.

---

## 1. Crear la base de datos PostgreSQL en Neon (Gratis)

1. Crea una cuenta en [neon.tech](https://neon.tech) y crea un proyecto nuevo (por ejemplo `inventario-ferreteria`).
2. Copia la cadena de conexión **Pooled** (`DATABASE_URL`) y, si Neon la entrega separada, la cadena **Direct** (`DIRECT_URL`).

---

## 2. Adaptar Prisma a PostgreSQL

En `prisma/schema.prisma`, cambia únicamente el bloque `datasource db`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

> **Importante:** Las migraciones creadas originalmente para SQLite en `prisma/migrations/` usan sintaxis SQLite. Antes del primer despliegue en PostgreSQL, regenera una migración limpia contra Neon (o usa `npx prisma db push` para inicializar las tablas en Neon y luego `npm run db:seed` para cargar categorías, unidades y el usuario administrador inicial).

---

## 3. Desplegar en Vercel (Plan Hobby — Gratis)

1. Entra a [vercel.com](https://vercel.com) e inicia sesión con GitHub.
2. Selecciona **Add New → Project** e importa `BeimarArispe/Inventario-Ferreteria`.
3. En **Environment Variables**, agrega:
   - `DATABASE_URL` → cadena pooled de Neon.
   - `DIRECT_URL` → cadena direct de Neon.
   - `AUTH_SECRET` → una cadena aleatoria larga (mínimo 32 caracteres, ej. generada con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
   - `NEXT_PUBLIC_STORE_NAME` → nombre de tu ferretería.
   - `NEXT_PUBLIC_CURRENCY_SYMBOL` → símbolo de moneda (ej. `Bs.`).
4. Pulsa **Deploy**. Cada futuro `git push` a `main` se desplegará automáticamente.

---

## 4. Primer acceso y seguridad en producción

1. Ingresa a tu dominio `https://tu-proyecto.vercel.app/login` con el usuario semilla:
   - **Correo:** `admin@ferreteria.local`
   - **Contraseña inicial:** `admin1234`
2. Ve de inmediato a **Administración → Usuarios**, edita tu cuenta y **cambia la contraseña** por una clave segura.

---

## 5. Imágenes de productos en Vercel

En desarrollo local las fotos se guardan en `public/uploads/productos/`. En Vercel el sistema de archivos es temporal, por lo que para subir fotos desde celular en producción se recomienda:
- Activar **Vercel Blob** (plan gratuito) o **Cloudinary** (plan gratuito), y actualizar únicamente el endpoint `src/app/api/uploads/productos/route.ts` para subir el buffer ahí y devolver la URL pública resultante. El resto de la app no cambia.

---

## 6. Respaldos periódicos

- **Desde el sistema:** Descarga periódicamente los CSV desde **Productos → Exportar CSV** y **Comprobantes → Exportar CSV**.
- **Desde Neon:** Neon mantiene historial de recuperación punto en el tiempo (*Point-in-Time Restore*) y permite respaldos completos con `pg_dump`.
