# 05. Pantallas y Flujos de Usuario

Este documento describe la estructura de navegación, las pantallas principales del sistema y los flujos clave de operación pensados para el día a día en una ferretería.

---

## 1. Mapa de Navegación

En escritorio se recomienda una **barra lateral izquierda fija** y en móvil un **menú desplegable + barra superior con buscador rápido**.

```text
├── Inicio (Dashboard de Resumen)
├── Productos (Catálogo y Precios)
│   ├── Nuevo Producto
│   └── Detalle / Editar Producto
├── Categorías
├── Unidades de Medida
├── Comprobantes / Notas de Venta    (Fase 2)
│   ├── Nuevo Comprobante (Emitir + PDF)
│   └── Detalle / Reimprimir / Anular
├── Movimientos / Kardex             (Fase 2)
└── Proveedores / Configuración      (Fase 3)
```

---

## 2. Descripción de Pantallas Principales

### 1. Inicio (Dashboard)
- **Tarjetas de indicadores (KPIs):** Total de productos activos, productos con **stock bajo** (ámbar), productos **agotados** (rojo) y total de categorías activas.
- **Lista rápida de atención:** Productos que requieren reposición pronto ordenados por urgencia.
- **Accesos directos:** `Nuevo producto`, `Emitir comprobante` (Fase 2) y `Buscar en catálogo`.

### 2. Catálogo de Productos (`/productos`)
- **Barra superior:** Buscador instantáneo (SKU, nombre, marca o código de barras) + filtros por categoría, estado de stock y estado activo/inactivo.
- **Tabla (PC) / Tarjetas (Móvil):** Muestra `SKU`, `Producto / Marca`, `Categoría`, `Ubicación`, `Precio Unit.`, `Stock Actual + Unidad` (ej. `24.5 m`, `15 pz`), badge de estado y acciones.

### 3. Formulario de Producto (`/productos/nuevo` y `/productos/[id]/editar`)
Organizado en 3 bloques claros:
1. **Identificación:** Nombre, SKU, Código de barras (opcional), Marca, Categoría, Descripción técnica.
2. **Precio, Medición y Stock:** Unidad de medida, **Precio de venta unitario**, Stock actual (en Fase 1) y Stock mínimo de alerta.
   - *Validación dinámica:* Ajusta enteros vs. decimales automáticamente según la unidad elegida.
3. **Almacenamiento:** Ubicación física opcional y estado (`Activo`/`Inactivo`).

### 4. Nuevo Comprobante / Nota de Venta (`/comprobantes/nuevo` — Fase 2)
Diseñada para emitir rápido desde mostrador:
- **Buscador de productos activos** (compatible con teclado y lector USB).
- **Tabla de ítems seleccionados:** Cantidad editable (respetando decimales y stock disponible), unidad, precio unitario (solo lectura del catálogo), subtotal de línea y botón de quitar.
- **Panel lateral/inferior de resumen:** Campos opcionales de cliente (`Nombre`, `Documento/Teléfono`, `Observaciones`), **Total general** destacado y botón **`Emitir comprobante`**.
- **Post-emisión:** Muestra confirmación con el número generado (`NV-000001`) y botones inmediatos para **`Descargar / Imprimir PDF`** o **`Nuevo comprobante`**.

### 5. Historial de Comprobantes (`/comprobantes` — Fase 2)
- Listado con correlativo, fecha, cliente, total, badge de estado (`EMITIDO` en verde / `ANULADO` en rojo) y acciones (`Ver detalle`, `Imprimir PDF`, `Anular`).

---

## 3. Flujos Principales

### Flujo A: Alta de un Producto Nuevo (Fase 1)

```mermaid
flowchart TD
    A["Usuario pulsa 'Nuevo Producto'"] --> B["Ingresa datos básicos (Nombre, SKU, Categoría, Precio)"]
    B --> C["Selecciona Unidad de Medida (ej. Pieza o Metro)"]
    C --> D{"¿La unidad permite decimales?"}
    D -- "No (ej. Pieza, Caja)" --> E["Habilitar solo números enteros en stock"]
    D -- "Sí (ej. Metro, Kg)" --> F["Habilitar cantidades decimales en stock"]
    E --> G["Ingresar stock inicial, stock mínimo y ubicación"]
    F --> G
    G --> H{"¿Datos válidos y SKU único?"}
    H -- "No" --> I["Mostrar mensajes de error en campos"]
    I --> B
    H -- "Sí" --> J["Guardar producto en BD y mostrar en catálogo"]
```

### Flujo B: Emisión de Comprobante con Descuento Automático de Stock (Fase 2)

```mermaid
flowchart TD
    A["Usuario abre 'Nuevo Comprobante'"] --> B["Busca y agrega productos activos con sus cantidades"]
    B --> C["Sistema calcula subtotales y total en tiempo real"]
    C --> D["Opcional: ingresa datos de cliente / observaciones"]
    D --> E["Usuario pulsa 'Emitir comprobante'"]
    E --> F{"¿Stock suficiente en servidor para todos los ítems?"}
    F -- "No" --> G["Rechazar emisión e indicar qué producto no alcanza"]
    G --> B
    F -- "Sí" --> H["Transacción atómica: crear comprobante (snapshot) + descontar stock + registrar SALIDA en Kardex"]
    H --> I["Mostrar confirmación con número NV-XXXXXX y botón Imprimir/Descargar PDF"]
```

### Flujo C: Anulación de Comprobante (Fase 2)

```mermaid
flowchart TD
    A["Usuario selecciona comprobante en estado EMITIDO"] --> B["Pulsa 'Anular' e ingresa motivo obligatorio"]
    B --> C["Confirma anulación"]
    C --> D["Transacción atómica: marcar ANULADO + devolver stock + registrar ENTRADA en Kardex"]
    D --> E["PDF queda marcado como ANULADO en futuras reimpresiones"]
```

---

## 4. Pautas de UX para Ferretería

- **Búsqueda prioritaria:** Atajo de teclado (ej. `/` o `Ctrl + K`) para buscar productos al instante.
- **Semáforo de stock consistente:** Verde (`normal`), Ámbar (`stock bajo`), Rojo (`agotado`).
- **Comprobante claro sin fricción:** Sin pantallas de cobro, pasarelas ni cálculo de vueltos; enfocado únicamente en armar la lista de productos, emitir el comprobante PDF y mantener el stock exacto.
- **Impresión económica:** El diseño del PDF debe ser limpio en blanco y negro para impresoras láser/tinta o térmicas.
