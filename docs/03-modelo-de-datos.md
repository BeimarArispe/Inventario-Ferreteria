# 03. Modelo de Datos

Este documento define las entidades de la base de datos para una ferretería de un solo almacén. El modelo soporta el catálogo con **precios unitarios**, el **Kardex de movimientos** y la emisión/anulación de **comprobantes internos (notas de venta PDF)** con trazabilidad completa.

---

## 1. Diagrama Entidad-Relación (ERD)

```mermaid
erDiagram
    CATEGORIA {
        int id PK
        string nombre UK
        string descripcion
        boolean activo
        datetime creado_en
        datetime actualizado_en
    }

    UNIDAD_MEDIDA {
        int id PK
        string nombre UK
        string abreviatura UK
        boolean permite_decimales
        boolean activo
    }

    PRODUCTO {
        int id PK
        string sku UK
        string codigo_barras UK
        string nombre
        string descripcion
        string marca
        string ubicacion
        decimal precio_unitario
        decimal stock_actual
        decimal stock_minimo
        int categoria_id FK
        int unidad_medida_id FK
        int proveedor_id FK "Opcional - Fase 3"
        boolean activo
        datetime creado_en
        datetime actualizado_en
    }

    COMPROBANTE {
        int id PK
        string numero_correlativo UK
        datetime fecha_emision
        string cliente_nombre "Opcional"
        string cliente_documento "Opcional"
        decimal subtotal
        decimal total
        string estado "EMITIDO | ANULADO"
        string observaciones
        string motivo_anulacion "Opcional"
        datetime anulado_en "Opcional"
        int usuario_id FK "Opcional - Fase 3"
    }

    COMPROBANTE_DETALLE {
        int id PK
        int comprobante_id FK
        int producto_id FK
        string nombre_producto_snapshot
        string unidad_abreviatura_snapshot
        decimal cantidad
        decimal precio_unitario_snapshot
        decimal subtotal_linea
    }

    MOVIMIENTO_INVENTARIO {
        int id PK
        int producto_id FK
        int comprobante_id FK "Opcional"
        string tipo "ENTRADA | SALIDA | AJUSTE"
        decimal cantidad
        decimal stock_anterior
        decimal stock_resultante
        string motivo
        string referencia
        int usuario_id FK "Opcional - Fase 3"
        datetime creado_en
    }

    PROVEEDOR {
        int id PK
        string nombre
        string telefono
        string correo
        string notas
        boolean activo
    }

    USUARIO {
        int id PK
        string nombre
        string email UK
        string password_hash
        string rol "ADMIN | ALMACENERO | CONSULTA"
        boolean activo
    }

    CATEGORIA ||--o{ PRODUCTO : "clasifica"
    UNIDAD_MEDIDA ||--o{ PRODUCTO : "mide"
    PROVEEDOR ||--o{ PRODUCTO : "suministra"
    PRODUCTO ||--o{ MOVIMIENTO_INVENTARIO : "registra"
    PRODUCTO ||--o{ COMPROBANTE_DETALLE : "incluido_en"
    COMPROBANTE ||--|{ COMPROBANTE_DETALLE : "contiene"
    COMPROBANTE ||--o{ MOVIMIENTO_INVENTARIO : "genera"
    USUARIO ||--o{ MOVIMIENTO_INVENTARIO : "ejecuta"
    USUARIO ||--o{ COMPROBANTE : "emite"
```

---

## 2. Diccionario de Entidades

### A. Entidades del Catálogo (Fase 1 — MVP)

#### 1. `categorias`
Organiza el catálogo de ferretería en grupos claros.
- `id`: Identificador único autoincremental.
- `nombre`: Nombre único de la categoría (ej. `Tornillería`, `Electricidad`, `Plomería`, `Pinturas`, `Herramientas Manuales`).
- `descripcion`: Detalle opcional del tipo de artículos agrupados.
- `activo`: Booleano (`true` por defecto) para borrado lógico.

#### 2. `unidades_medida`
Define cómo se cuenta o fracciona cada producto.
- `id`: Identificador único.
- `nombre`: Nombre completo (ej. `Pieza`, `Metro`, `Kilogramo`, `Caja`, `Litro`, `Bolsa`, `Juego`).
- `abreviatura`: Etiqueta corta para tablas y comprobantes (`pz`, `m`, `kg`, `cj`, `lt`, `bls`, `jgo`).
- `permite_decimales`: Booleano clave del negocio:
  - `false` para `Pieza`, `Caja`, `Juego` (solo acepta enteros).
  - `true` para `Metro`, `Kilogramo`, `Litro` (acepta fracciones como `0.5` o `2.25`).
- `activo`: Booleano para borrado lógico.

#### 3. `productos`
Entidad central del inventario.
- `id`: Identificador único.
- `sku`: Código interno único y obligatorio (ej. `ELE-CAB-001`, `TOR-HEX-M8`).
- `codigo_barras`: Código EAN/UPC del fabricante (opcional, único cuando existe).
- `nombre`: Nombre claro del producto (ej. `Cable eléctrico THW calibre 12 rojo`).
- `descripcion`: Especificaciones técnicas adicionales (medida, material, acabado, presentación).
- `marca`: Fabricante o marca (ej. `Truper`, `Pretul`, `Volteck`, `Genérico`).
- `ubicacion`: Referencia física en la ferretería (ej. `Pasillo 2 - Estante B - Caja 4`).
- `precio_unitario`: Tipo `DECIMAL(12,2)` — precio de venta unitario vigente para cálculo de comprobantes.
- `stock_actual`: Tipo `DECIMAL(12,3)` — cantidad disponible actualmente.
- `stock_minimo`: Tipo `DECIMAL(12,3)` — umbral de alerta de stock bajo.
- `categoria_id`: Relación obligatoria con `categorias`.
- `unidad_medida_id`: Relación obligatoria con `unidades_medida`.
- `activo`: Booleano (`true` por defecto). Los productos descontinuados se desactivan en lugar de borrarse.

---

### B. Entidades de Movimientos y Comprobantes (Fase 2)

#### 4. `comprobantes`
Representa cada comprobante interno / nota de venta emitida e imprimible en PDF.
- `id`: Identificador único.
- `numero_correlativo`: Código secuencial único generado automáticamente (ej. `NV-000001`).
- `fecha_emision`: Fecha y hora exacta de emisión.
- `cliente_nombre`: Nombre opcional del cliente (si no se ingresa, puede imprimirse como `Público general`).
- `cliente_documento`: Dato opcional (CI / NIT / teléfono).
- `subtotal` y `total`: Tipo `DECIMAL(12,2)`.
- `estado`: Enum `EMITIDO` o `ANULADO`.
- `observaciones`: Notas opcionales impresas al pie del comprobante.
- `motivo_anulacion` y `anulado_en`: Obligatorios únicamente si el estado cambia a `ANULADO`.

#### 5. `comprobante_detalles`
Líneas de productos dentro de un comprobante. Guarda **copias congeladas (*snapshots*)** para preservar la historia:
- `comprobante_id`: Relación obligatoria con `comprobantes`.
- `producto_id`: Relación con `productos` (trazabilidad).
- `nombre_producto_snapshot`: Nombre del producto al momento de emitir.
- `unidad_abreviatura_snapshot`: Abreviatura de unidad al momento de emitir (ej. `m`, `pz`).
- `cantidad`: Tipo `DECIMAL(12,3)`.
- `precio_unitario_snapshot`: Tipo `DECIMAL(12,2)` — precio vigente al momento de emitir.
- `subtotal_linea`: Tipo `DECIMAL(12,2)` — resultado de `cantidad × precio_unitario_snapshot` redondeado a 2 decimales.

#### 6. `movimientos_inventario` *(Kardex)*
Registra cada cambio en las existencias, tanto manuales como los disparados por comprobantes.
- `producto_id`: Relación obligatoria con `productos`.
- `comprobante_id`: Relación opcional con `comprobantes` (presente cuando el movimiento nace de emitir o anular un comprobante).
- `tipo`: Enum `ENTRADA`, `SALIDA`, `AJUSTE`.
- `cantidad`: Cantidad del movimiento (`DECIMAL(12,3)`).
- `stock_anterior` y `stock_resultante`: Fotografía del stock antes y después del movimiento.
- `motivo`: Explicación breve (ej. `Emisión comprobante NV-000001`, `Anulación comprobante NV-000001`, `Reposición de proveedor`, `Conteo físico`).
- `referencia`: Folio o nota opcional.

---

### C. Entidades de Expansión (Fase 3)

#### 7. `proveedores`
Catálogo básico de contacto de distribuidores para facilitar reposiciones cuando un producto llega a stock bajo.

#### 8. `usuarios`
Control de acceso con roles (`ADMIN`, `ALMACENERO`, `CONSULTA`) para auditar quién emitió un comprobante o realizó un ajuste.

---

## 3. Reglas de Integridad de Datos

1. **Precisión numérica exacta:** Cantidades en `DECIMAL(12,3)` y montos monetarios en `DECIMAL(12,2)` — nunca usar `float` para stock ni precios.
2. **Validación por unidad de medida:** Si `permite_decimales = false`, no se permiten cantidades fraccionarias en stock, movimientos ni comprobantes.
3. **Sin stock negativo:** `stock_actual >= 0` en todo momento.
4. **Transacciones atómicas:** Emitir un comprobante (crear encabezado + detalles + descontar stock + insertar movimientos `SALIDA`) y anular un comprobante (marcar `ANULADO` + devolver stock + insertar movimientos `ENTRADA`) se ejecutan dentro de una transacción de base de datos.
5. **Inmutabilidad histórica:** Ni `movimientos_inventario` ni `comprobantes` se eliminan físicamente.
6. **Borrado lógico:** Categorías, unidades y productos usan `activo = false`.

---

## 4. Datos Semilla Iniciales (`seed.ts`)

- **Unidades base:** Pieza (`pz`, enteros), Caja (`cj`, enteros), Juego (`jgo`, enteros), Bolsa (`bls`, enteros), Metro (`m`, decimales), Kilogramo (`kg`, decimales), Litro (`lt`, decimales).
- **Categorías base:** Herramientas Manuales, Herramientas Eléctricas, Tornillería y Fijación, Electricidad, Plomería, Pinturas y Adhesivos, Materiales de Construcción, Seguridad Industrial.
