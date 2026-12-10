# 01. Alcance y Requisitos

## 1. Propósito del Proyecto

Desarrollar un sistema de gestión de inventario para una **ferretería con un solo almacén principal**, que permita administrar el catálogo de productos, categorías, unidades de medida y existencias, e incluya la capacidad de **emitir comprobantes internos / notas de venta imprimibles en PDF** con cálculo de subtotales y total, descontando automáticamente el stock del inventario.

---

## 2. Alcance Detallado: Qué SÍ incluye y Qué NO incluye

### Incluido en el alcance
- **Catálogo de productos ferreteros:** Administración de artículos con SKU, código de barras opcional, marca, descripción técnica, ubicación física, **precio de venta unitario**, stock actual y stock mínimo.
- **Categorías y Unidades de Medida:** Clasificación flexible y soporte para unidades enteras (`pieza`, `caja`, `bolsa`, `juego`) y fraccionables (`metro`, `kilogramo`, `litro`).
- **Control de existencias y Kardex:** Registro de entradas, salidas, ajustes por conteo físico e historial completo de movimientos.
- **Emisión de Comprobantes / Notas de Venta (PDF):**
  - Selección de productos y cantidades (enteras o decimales según la unidad).
  - Cálculo automático de **subtotal por línea** y **total general** usando el precio unitario vigente.
  - Numeración correlativa automática (ej. `NV-000001`).
  - Generación de **documento PDF imprimible** (formato carta/A4 o ticket térmico, según configuración).
  - **Descuento automático de stock** al emitir el comprobante y registro vinculado en el historial de movimientos.
  - **Anulación de comprobantes** con reintegro automático de stock y registro de motivo.
- **Alertas visuales de inventario:** Identificación inmediata de productos agotados o con stock bajo.
- **Expansión planificada (Fase 3):** Proveedores, exportación a CSV/Excel, escaneo de códigos de barras y usuarios/roles.

### Explícitamente EXCLUIDO (Fuera de alcance)
- **Pagos en línea o pasarelas de pago** (tarjetas en web, enlaces de pago, Stripe, PayPal, etc.).
- **Facturación electrónica fiscal oficial** conectada a entidades tributarias (SIN, SAT, SUNAT, DIAN, etc.), generación de XML/CUF/timbrado fiscal o cálculo de impuestos fiscales obligatorios.
- **Gestión de caja registradora / tesorería** (apertura y cierre de caja, arqueos de efectivo, vueltos, cuentas por cobrar o créditos).
- **Tienda en línea / e-commerce** para clientes externos.
- **Gestión multi-sucursal** o traslados entre distintas bodegas (el sistema está diseñado para un solo almacén principal).

---

## 3. Particularidades del Dominio Ferretero

1. **Unidades fraccionables y cálculo de precios:** Un cliente puede llevar `2.5 metros` de cable o `0.75 kg` de clavos. Tanto el stock como los subtotales deben calcularse con precisión decimal exacta (`cantidad × precio_unitario`).
2. **Inmutabilidad histórica de comprobantes:** Si el precio o nombre de un producto cambia mañana, los comprobantes emitidos anteriormente deben conservar exactamente el nombre, unidad y precio que tenían al momento de emitirse (*snapshot*).
3. **Gran variedad de artículos similares:** Tornillos, tuercas, codos de PVC o brocas varían por milímetros o pulgadas. Se requiere búsqueda instantánea por SKU, nombre, marca o código de barras.
4. **Integridad ante errores humanos:** Los comprobantes emitidos no se eliminan ni editan libremente; si hubo un error, se **anulan**, lo que deja constancia histórica y devuelve el stock al inventario automáticamente.
5. **Borrado lógico:** Los productos descontinuados se marcan como inactivos para no romper el historial de comprobantes ni el Kardex.

---

## 4. Requisitos Funcionales (RF)

### Módulo A: Categorías y Unidades de Medida
- **RF-01 Gestión de Categorías:** Crear, listar, editar y activar/desactivar categorías de productos (ej. Electricidad, Plomería, Tornillería, Pinturas, Herramientas).
- **RF-02 Gestión de Unidades de Medida:** Crear, listar, editar y activar/desactivar unidades con nombre, abreviatura (`pz`, `m`, `kg`, `cj`, `lt`) e indicador `permite_decimales`.

### Módulo B: Catálogo de Productos y Precios
- **RF-03 Gestión de Productos (CRUD):** Registrar, consultar, editar y activar/desactivar productos con:
  - Código SKU único (obligatorio) y código de barras (opcional, único).
  - Nombre, marca (opcional) y descripción técnica.
  - Categoría y unidad de medida.
  - **Precio de venta unitario** (mayor o igual a `0`, con 2 decimales).
  - Stock actual y stock mínimo de alerta.
  - Ubicación física en almacén (opcional, ej. `Pasillo A - Estante 3`).
- **RF-04 Búsqueda y Filtrado:** Buscar en tiempo real por nombre, SKU, código de barras o marca; filtrar por categoría, estado (`activo`/`inactivo`) y condición de stock (`normal`, `stock bajo`, `agotado`).
- **RF-05 Alertas de Stock:** Mostrar indicadores visuales y listado de atención para productos con `stock_actual = 0` (agotado) o `stock_actual <= stock_minimo` (stock bajo).

### Módulo C: Movimientos de Inventario (Kardex)
- **RF-06 Entradas de Inventario:** Registrar ingresos de mercancía (reposición de proveedor, devolución) incrementando el stock con motivo y fecha.
- **RF-07 Salidas Manuales de Inventario:** Registrar salidas que no correspondan a un comprobante (uso interno, merma, daño) validando stock disponible.
- **RF-08 Ajustes de Inventario:** Registrar correcciones tras conteo físico indicando stock real y motivo del ajuste.
- **RF-09 Consulta de Historial (Kardex):** Visualizar cronológicamente todos los movimientos (manuales y generados por comprobantes) filtrables por producto, tipo y rango de fechas.

### Módulo D: Emisión de Comprobantes / Notas de Venta (PDF)
- **RF-10 Creación de Comprobante:** Permitir armar un comprobante agregando uno o varios productos activos, especificando la cantidad de cada uno y mostrando automáticamente el precio unitario, subtotal por ítem y total general.
- **RF-11 Datos de Encabezado del Comprobante:** Asignar número correlativo único automático (ej. `NV-000001`), fecha/hora de emisión y campos opcionales de referencia (nombre del cliente o nota/observación).
- **RF-12 Descuento Automático de Stock:** Al confirmar/emitir el comprobante, validar stock suficiente de todos los ítems, descontar las cantidades del inventario y generar automáticamente los movimientos de tipo `SALIDA` vinculados al comprobante dentro de una sola transacción.
- **RF-13 Generación e Impresión de PDF:** Generar un documento PDF limpio con los datos de la ferretería, número de comprobante, fecha, tabla de ítems (cantidad, unidad, descripción, precio unitario, subtotal) y total general, listo para descargar o imprimir.
- **RF-14 Historial y Reimpresión de Comprobantes:** Listar comprobantes emitidos con filtros por número, fecha y estado (`EMITIDO` / `ANULADO`), permitiendo ver el detalle y reimprimir el PDF en cualquier momento.
- **RF-15 Anulación de Comprobantes:** Permitir anular un comprobante `EMITIDO` ingresando un motivo obligatorio; la anulación cambia el estado a `ANULADO` y reintegra automáticamente el stock mediante movimientos de entrada/reversión vinculados al comprobante.

### Módulo E: Ampliaciones Futuras (Fase 3)
- **RF-16 Proveedores:** Catálogo básico de proveedores vinculados a productos para reposición.
- **RF-17 Exportación:** Exportar catálogo, alertas de stock bajo y resumen de comprobantes a CSV/Excel.
- **RF-18 Usuarios y Roles:** Inicio de sesión y permisos básicos (`Administrador`, `Almacenero`, `Consulta`).

---

## 5. Reglas de Negocio (RN)

- **RN-01 Unicidad de identificadores:** No pueden existir dos productos con el mismo `SKU` ni con el mismo `codigo_barras` (cuando este se proporcione).
- **RN-02 Validación de decimales por unidad:** Si `unidad_medida.permite_decimales = false`, las cantidades en stock, movimientos y comprobantes deben ser números enteros estrictos.
- **RN-03 Cero stock negativo:** Ninguna salida manual ni emisión de comprobante puede dejar `stock_actual < 0`. Si un ítem del comprobante no tiene stock suficiente, se rechaza la emisión completa.
- **RN-04 Atomicidad de emisión y anulación:** La creación de un comprobante + descuento de stock + registro en Kardex se ejecutan como una transacción atómica (todo o nada). Lo mismo aplica al anular un comprobante.
- **RN-05 Congelamiento de datos (Snapshot):** Cada línea de comprobante guarda copia del nombre del producto, abreviatura de unidad y precio unitario vigentes en ese instante. Ediciones futuras al catálogo no alteran comprobantes históricos.
- **RN-06 Inmutabilidad de comprobantes:** Un comprobante `EMITIDO` no se modifica ni se borra físicamente; solo puede pasar a estado `ANULADO` (y un comprobante ya `ANULADO` no puede volver a anularse ni reactivarse).
- **RN-07 Correlativo sin saltos manuales:** El número de comprobante (`NV-000001`, `NV-000002`...) se genera automáticamente de forma secuencial e irrepetible.
- **RN-08 Precisión monetaria y de cantidad:** Las cantidades usan `DECIMAL(12,3)` y los precios/totales usan `DECIMAL(12,2)` con redondeo estándar a 2 decimales.
- **RN-09 Borrado lógico:** Categorías, unidades y productos con historial no se eliminan físicamente; se desactivan (`activo = false`). No se pueden agregar productos inactivos a nuevos comprobantes.

---

## 6. Requisitos No Funcionales (RNF)

- **RNF-01 Rapidez de operación:** Buscar un producto y agregarlo a un comprobante debe ser ágil (búsqueda reactiva y soporte de teclado/lector de código de barras USB).
- **RNF-02 Diseño Responsivo:** Totalmente usable en monitor de escritorio (mostrador/impresión) y en celular o tablet (consulta y conteo en pasillos).
- **RNF-03 Integridad y Consistencia:** Todas las validaciones críticas se ejecutan en el servidor antes de persistir en la base de datos.
- **RNF-04 Impresión limpia:** El PDF generado debe verse nítido tanto en impresión blanco y negro como en pantalla, incluyendo leyenda clara de que es un comprobante interno / nota de venta (no factura fiscal).
- **RNF-05 Mantenibilidad:** Código tipado con TypeScript, validaciones centralizadas con Zod y arquitectura modular.
- **RNF-06 Respaldos:** Facilidad para respaldar periódicamente la base de datos y recuperar el historial de inventario y comprobantes.

---

## 7. Supuestos y Restricciones

- **Moneda única:** El sistema opera en una sola moneda local configurable (símbolo y nombre de la ferretería definidos en configuración/entorno).
- **Un solo almacén:** Todo el stock pertenece a una única bodega/ferretería.
- **Sin obligación tributaria integrada:** El comprobante emitido sirve como constancia de entrega/venta interna y respaldo de salida de almacén; si en el futuro se requiere facturación fiscal oficial, se integrará como un módulo adicional.
