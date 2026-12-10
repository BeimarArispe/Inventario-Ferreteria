# Sistema de Inventario para Ferretería

Documentación de planificación y diseño para el **Sistema de Gestión de Inventario** orientado a una ferretería de un solo almacén principal.

> **Alcance clave:** Este sistema se enfoca en el **control de inventario** (catálogo, precios unitarios, existencias, movimientos) e incluye la **emisión de comprobantes internos / notas de venta imprimibles en PDF** con descuento automático de stock. **No incluye** pagos en línea, pasarelas de pago, caja registradora ni facturación electrónica fiscal.

---

## Índice de Documentación

| # | Documento | Contenido |
|---|---|---|
| 1 | [Alcance y Requisitos](docs/01-alcance-y-requisitos.md) | Objetivos, exclusiones, requisitos funcionales/no funcionales, reglas de negocio y supuestos. |
| 2 | [Arquitectura y Tecnologías](docs/02-arquitectura-y-tecnologias.md) | Recomendación de plataforma (Web responsiva), stack JS/TS (Next.js + TypeScript) y estructura del proyecto. |
| 3 | [Modelo de Datos](docs/03-modelo-de-datos.md) | Diagrama Entidad-Relación (ERD), diccionario de tablas (incluyendo precios y comprobantes) y reglas de integridad. |
| 4 | [Plan de Desarrollo](docs/04-plan-de-desarrollo.md) | Hoja de ruta dividida en fases incrementales (MVP, Kardex + Comprobantes PDF, y ampliaciones). |
| 5 | [Pantallas y Flujos](docs/05-pantallas-y-flujos.md) | Mapa de vistas, flujos de operación (alta, Kardex y emisión/anulación de comprobantes) y pautas de UX. |
| 6 | [Historias de Usuario](docs/06-historias-de-usuario.md) | Historias de usuario detalladas por épica con criterios de aceptación verificables. |
| 7 | [Guía de Despliegue](docs/07-guia-de-despliegue.md) | Pasos para migrar de SQLite local a Neon (PostgreSQL) + Vercel y configurar respaldos. |

---

## Resumen Técnico Propuesto

- **Plataforma:** Aplicación Web Responsiva (compatible con PC de mostrador, tablet y teléfono móvil en pasillos).
- **Frontend y Backend:** Next.js (App Router) con React y TypeScript.
- **Estilos y UI:** Tailwind CSS + componentes accesibles (shadcn/ui).
- **Base de Datos y ORM:** PostgreSQL (**local durante el desarrollo** → **Neon** en producción) con Prisma ORM.
- **Despliegue futuro:** Web en la nube con **Vercel** (plan gratuito) conectado a GitHub.
- **Validación:** Zod + React Hook Form.
- **Generación de PDF:** `@react-pdf/renderer` (o plantilla de impresión optimizada) para emitir notas de venta limpias.

---

## Estado del Proyecto

- [x] Definición detallada de alcance, requisitos, reglas de negocio e historias de usuario
- [x] Documentación de arquitectura, modelo de datos, plan y flujos
- [x] Configuración inicial del repositorio y base de datos (Fase 0)
- [x] Desarrollo del MVP — Catálogo, Categorías, Unidades y Precios (Fase 1)
- [x] Kardex y Comprobantes / Notas de Venta PDF (Fase 2)
- [x] Proveedores, exportación CSV, usuarios/login y guía de despliegue en la nube (Fase 3)
