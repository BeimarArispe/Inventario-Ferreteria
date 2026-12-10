# 02. Arquitectura y Tecnologías

## 1. Recomendación de Plataforma

Dado que el proyecto utilizará **JavaScript / TypeScript (React, Next.js, Node.js)**, la plataforma recomendada es una **Aplicación Web Responsiva** (con posibilidad de instalarse como **PWA**).

### ¿Por qué Web Responsiva y no solo Escritorio o Móvil?
- **Funciona en cualquier dispositivo:** Se puede usar desde la PC del mostrador y, al mismo tiempo, desde un celular o tablet mientras se revisan estantes en la bodega.
- **Cero instalaciones complejas:** Basta con abrir el navegador (en red local o en la nube).
- **Escaneo futuro sencillo:** Desde un navegador móvil se puede usar la cámara para leer códigos de barras, o conectar un lector USB en PC sin configuración extra (actúa como teclado).
- **Un solo código base:** Evita mantener proyectos separados para Windows, Android e iOS.

---

## 2. Stack Tecnológico Recomendado

| Capa | Tecnología | Motivo de elección |
|---|---|---|
| **Framework Full-Stack** | **Next.js (App Router)** | Permite desarrollar frontend (React) y backend (Route Handlers / Server Actions) en un solo proyecto TypeScript. |
| **Lenguaje** | **TypeScript** | Reduce errores en tiempo de desarrollo y documenta los modelos de datos (productos, unidades, stock). |
| **Estilos y UI** | **Tailwind CSS + shadcn/ui** | Desarrollo ágil, tablas limpias, formularios accesibles y excelente diseño responsivo. |
| **Base de Datos** | **PostgreSQL** *(Local en desarrollo → Neon en producción)* | Desarrollo 100% local con PostgreSQL (nativo o Docker) para trabajar offline y sin cuentas externas; al desplegar en la nube se migra a Neon cambiando solo `DATABASE_URL`. |
| **ORM** | **Prisma ORM** | Esquema declarativo muy legible, migraciones automáticas y autocompletado total en TypeScript. |
| **Validación** | **Zod + React Hook Form** | Valida formularios tanto en cliente como en servidor con las mismas reglas. |
| **Iconos** | **Lucide React** | Set moderno y ligero ideal para interfaces de inventario. |
| **Pruebas** | **Vitest** (lógica) + **Playwright** (flujos E2E, opcional) | Verifica cálculos de stock y flujos críticos de alta/edición. |

---

## 3. Arquitectura de la Aplicación

Se propone una **arquitectura monolítica modular** dentro de Next.js. Para una sola ferretería, separar microservicios añadiría complejidad innecesaria; mantener capas bien organizadas dentro de un mismo repositorio es más rápido y mantenible.

```mermaid
flowchart TD
    UI["Interfaz Web Responsiva (React / Tailwind)"]
    API["Capa de Aplicación (Server Actions / API Routes)"]
    VAL["Validación de Esquemas (Zod)"]
    SVC["Servicios de Dominio (Productos, Categorías, Stock)"]
    ORM["Acceso a Datos (Prisma ORM)"]
    DB[("Base de Datos (PostgreSQL Local / Neon)")]

    UI --> API
    API --> VAL
    VAL --> SVC
    SVC --> ORM
    ORM --> DB
```

### Principios de organización
1. **Validación estricta en servidor:** Nunca confiar solo en la validación del navegador; toda operación pasa por Zod antes de tocar la base de datos.
2. **Separación de lógica de negocio:** Las reglas (ej. impedir stock negativo o validar si una unidad acepta decimales) viven en funciones de servicio reutilizables (`src/services/`), no mezcladas en componentes visuales.
3. **Transacciones atómicas (Fase 2):** Cuando se registre un movimiento de inventario, la creación del registro en el historial y la actualización del stock del producto se ejecutan dentro de una misma transacción de Prisma (`prisma.$transaction`).

---

## 4. Estructura de Carpetas Propuesta

Cuando inicie la Fase 0 de implementación, se recomienda esta estructura:

```text
Proyecto - Almacen/
├── docs/                       # Documentación de planificación y arquitectura
├── prisma/
│   ├── schema.prisma           # Definición del modelo de datos
│   ├── migrations/             # Historial de migraciones de BD
│   └── seed.ts                 # Datos iniciales (categorías y unidades base)
├── src/
│   ├── app/                    # Rutas y páginas (Next.js App Router)
│   │   ├── layout.tsx          # Layout principal con barra lateral/navegación
│   │   ├── page.tsx            # Dashboard / resumen del inventario
│   │   ├── productos/          # Listado, creación y edición de productos
│   │   ├── categorias/         # Gestión de categorías
│   │   ├── unidades/           # Gestión de unidades de medida
│   │   ├── movimientos/        # (Fase 2) Entradas, salidas y kardex
│   │   └── api/                # Endpoints REST si se requieren
│   ├── components/
│   │   ├── ui/                 # Componentes base (botones, tablas, modales)
│   │   └── inventario/         # Componentes propios del dominio
│   ├── lib/
│   │   ├── prisma.ts           # Instancia singleton de Prisma Client
│   │   └── validations/        # Esquemas Zod (producto, categoría, unidad)
│   └── services/               # Lógica de negocio y consultas a BD
├── package.json
└── tsconfig.json
```

---

## 5. Entorno de Desarrollo Local y Despliegue Futuro en la Nube

El proyecto se desarrollará **100% de forma local** primero y se desplegará en la nube cuando las funcionalidades principales estén listas y validadas.

### Etapa 1: Desarrollo Local (Actual)
- **Aplicación:** Next.js corriendo en `http://localhost:3000`.
- **Base de datos:** **PostgreSQL local** (instalado directamente en Windows o mediante `docker-compose.yml`). Usar PostgreSQL desde local garantiza compatibilidad exacta con producción (mismos tipos `DECIMAL`, enums y migraciones de Prisma).
- **Configuración:** Variables en archivo `.env` local (ignorado por Git).

### Etapa 2: Despliegue en la Nube (Producción Futura — Plan Gratuito)

| Componente | Servicio Seleccionado | Alternativa Compatible |
|---|---|---|
| **Hosting (Frontend + Backend Next.js)** | **Vercel** (Plan Hobby — gratuito) | Netlify (Plan Free) |
| **Base de Datos (PostgreSQL)** | **Neon** (Plan Free — 0.5 GB) | Supabase (Plan Free — 500 MB) |
| **Repositorio y CI/CD** | **GitHub** (despliegue automático al hacer `push` a `main`) | GitLab / Bitbucket |

### Pasos cuando llegue el momento de desplegar
1. Crear la base de datos en **Neon** y copiar sus cadenas de conexión (`DATABASE_URL` y `DIRECT_URL`).
2. Conectar el repositorio de **GitHub** a **Vercel** y cargar las variables de entorno.
3. Ejecutar `prisma migrate deploy` para replicar exactamente el esquema local en Neon.
4. Habilitar inicio de sesión básico antes de cargar datos reales de la ferretería en internet.
