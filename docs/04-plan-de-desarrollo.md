# 04. Plan de Desarrollo por Fases

El desarrollo se organiza en **fases incrementales** para entregar primero un catálogo sólido con categorías, unidades y precios (Fase 1), incorporar después el motor de movimientos de inventario y la emisión de comprobantes PDF con descuento automático de stock (Fase 2), y cerrar con funciones avanzadas de operación (Fase 3).

---

## Resumen de Fases

| Fase | Nombre | Objetivo Principal |
|---|---|---|
| **Fase 0** | Preparación del entorno | Inicializar proyecto Next.js + TypeScript + Prisma + BD y datos semilla. |
| **Fase 1 (MVP)** | Catálogo, Categorías, Unidades y Precios | Gestionar todo el catálogo ferretero, unidades de medida, precios unitarios y stock base. |
| **Fase 2** | Kardex y Comprobantes / Notas de Venta (PDF) | Controlar entradas/salidas/ajustes y emitir/anular comprobantes PDF con descuento automático de stock. |
| **Fase 3** | Operación Avanzada | Proveedores, exportación de reportes, escaneo de códigos de barras y usuarios/roles. |

---

## Fase 0: Preparación y Base Técnica

**Objetivo:** Dejar lista la estructura del proyecto, herramientas de calidad y conexión a la base de datos.

### Tareas
- [ ] Inicializar proyecto Next.js (App Router) con TypeScript y Tailwind CSS.
- [ ] Configurar ESLint, Prettier y variables de entorno (`.env.example`, incluyendo datos básicos de la ferretería y símbolo de moneda).
- [ ] Instalar y configurar Prisma ORM conectado a **PostgreSQL local** (sin dependencias externas durante el desarrollo).
- [ ] Crear el esquema inicial (`categorias`, `unidades_medida`, `productos`) y ejecutar la primera migración.
- [ ] Crear script `prisma/seed.ts` con categorías y unidades ferreteras predeterminadas.
- [ ] Configurar librería de componentes UI (shadcn/ui + Lucide React) y layout base responsivo.

**Criterio de terminado:** La aplicación levanta en local, se conecta a la base de datos y muestra la plantilla base con navegación en PC y móvil.

---

## Fase 1 (MVP): Catálogo de Productos, Categorías, Unidades y Precios

**Objetivo:** Administrar completamente los productos de la ferretería con sus categorías, unidades de medida (enteras y fraccionables), precio de venta unitario y existencias.

### Tareas
- [ ] **Módulo de Categorías (HU-01):**
  - [ ] Listar categorías con conteo de productos activos asociados.
  - [ ] Crear, editar y activar/desactivar categorías.
- [ ] **Módulo de Unidades de Medida (HU-02):**
  - [ ] Listar unidades mostrando nombre, abreviatura y si permite decimales.
  - [ ] Crear, editar y activar/desactivar unidades.
- [ ] **Módulo de Productos (HU-03, HU-04, HU-05):**
  - [ ] Listado paginado con buscador instantáneo (por nombre, SKU, marca o código de barras).
  - [ ] Filtros por categoría, estado (`activo`/`inactivo`) y condición de stock (`normal`, `stock bajo`, `agotado`).
  - [ ] Formulario de alta y edición con validación Zod:
    - SKU único y código de barras opcional único.
    - Precio de venta unitario (`DECIMAL(12,2)`).
    - Validación dinámica de decimales según la unidad de medida elegida.
    - Stock actual, stock mínimo y ubicación física opcional.
  - [ ] Vista de detalle del producto y borrado lógico (activar/desactivar).
- [ ] **Panel Resumen Inicial (HU-06):**
  - [ ] Tarjetas con total de productos activos, productos con stock bajo y productos agotados.
  - [ ] Lista rápida de reposición y accesos directos.
- [ ] **Pruebas unitarias básicas:** Validar reglas de SKU único, decimales por unidad, precio válido y no permitir stock negativo.

**Criterio de terminado:** El catálogo real de la ferretería puede cargarse, consultarse en segundos y mostrar alertas de stock bajo.

---

## Fase 2: Movimientos de Inventario (Kardex) y Comprobantes PDF

**Objetivo:** Trazabilidad total de existencias y emisión de comprobantes internos / notas de venta imprimibles en PDF con descuento automático de stock.

### Tareas
- [ ] **Base de datos:** Agregar `movimientos_inventario`, `comprobantes` y `comprobante_detalles` en Prisma y migrar BD.
- [ ] **Movimientos de Inventario / Kardex (HU-07, HU-08):**
  - [ ] Servicio transaccional para entradas, salidas manuales (sin stock negativo) y ajustes por conteo físico.
  - [ ] Bloquear edición directa de `stock_actual` en el formulario de producto (todo cambio pasa por Kardex o Comprobantes).
  - [ ] Vista de historial general y por producto con filtros por tipo y fecha.
- [ ] **Emisión de Comprobantes / Notas de Venta (HU-09, HU-10, HU-11):**
  - [ ] Pantalla de nuevo comprobante: buscador rápido de productos activos, cantidades con validación de decimales y stock, cálculo en tiempo real de subtotales y total, datos opcionales del cliente.
  - [ ] Servicio transaccional de emisión: genera correlativo único (`NV-000001`), guarda *snapshots* de nombre/unidad/precio, descuenta stock y registra movimientos `SALIDA` en el Kardex.
  - [ ] Generación e impresión de **PDF** (con leyenda de comprobante interno no fiscal y marca `ANULADO` cuando corresponda).
  - [ ] Historial de comprobantes con filtros, vista de detalle y reimpresión de PDF.
  - [ ] Flujo de **Anulación** con motivo obligatorio y reintegro automático de stock en transacción atómica.
- [ ] **Pruebas críticas:** Verificar atomicidad al emitir con stock insuficiente, preservación de precios históricos (*snapshot*) y reversión de stock al anular.

**Criterio de terminado:** Cada comprobante emitido descuenta stock automáticamente, puede imprimirse/reimprimirse en PDF y puede anularse devolviendo el inventario de forma consistente.

---

## Fase 3: Proveedores, Reportes y Control de Acceso

**Objetivo:** Facilitar la reposición, la toma física de inventario y la operación por múltiples empleados.

### Tareas
- [ ] **Proveedores:** CRUD básico de proveedores y asociación opcional a productos.
- [ ] **Exportación:** Exportar catálogo actual, lista de productos con stock bajo y resumen de comprobantes a CSV / Excel.
- [ ] **Soporte de códigos de barras:** Lectura rápida con escáner USB o cámara del celular para agregar productos a un comprobante o consultar stock.
- [ ] **Usuarios y Roles:** Autenticación (Auth.js) con roles `ADMIN`, `ALMACENERO` y `CONSULTA`.
- [ ] **Despliegue en la Nube y Respaldos:** Subir repositorio a GitHub, crear BD en **Neon**, desplegar en **Vercel** con variables de entorno y documentar respaldos periódicos.

**Criterio de terminado:** El sistema opera con múltiples usuarios, genera listas exportables y cuenta con respaldo periódico.
