# 06. Historias de Usuario y Criterios de Aceptación

Este documento detalla las historias de usuario del sistema agrupadas por épicas, junto con sus **criterios de aceptación** verificables para guiar el desarrollo y las pruebas.

---

## Épica 1: Categorías y Unidades de Medida

### HU-01: Administrar categorías de productos
**Como** encargado de almacén,  
**quiero** crear, editar y desactivar categorías de productos,  
**para** mantener organizado el catálogo de la ferretería y facilitar la búsqueda.

**Criterios de aceptación:**
- Puedo crear una categoría ingresando al menos su nombre (único, sin distinguir mayúsculas/minúsculas) y una descripción opcional.
- Si intento registrar una categoría con un nombre ya existente, el sistema muestra un mensaje de error claro y no guarda el duplicado.
- En el listado puedo ver cuántas unidades/productos activos pertenecen a cada categoría.
- Puedo desactivar una categoría en lugar de eliminarla; las categorías inactivas no aparecen al crear nuevos productos, pero siguen mostrándose en productos históricos.

---

### HU-02: Administrar unidades de medida (enteras y fraccionables)
**Como** encargado de almacén,  
**quiero** definir unidades de medida indicando su abreviatura y si permiten decimales,  
**para** controlar correctamente artículos por pieza/caja y materiales a granel como metros o kilogramos.

**Criterios de aceptación:**
- Puedo crear una unidad con nombre (ej. `Metro`), abreviatura (ej. `m`) y bandera `permite_decimales` (`Sí` / `No`).
- Tanto el nombre como la abreviatura deben ser únicos.
- Al cargar el sistema por primera vez existen unidades precargadas (`pz`, `cj`, `jgo`, `bls`, `m`, `kg`, `lt`).
- No puedo eliminar físicamente una unidad si ya está asignada a uno o más productos; solo puedo desactivarla.

---

## Épica 2: Catálogo de Productos y Precios

### HU-03: Registrar un nuevo producto en el inventario
**Como** encargado de almacén,  
**quiero** dar de alta un producto con su SKU, categoría, unidad de medida, precio unitario, stock inicial y stock mínimo,  
**para** tenerlo disponible para control de existencias y emisión de comprobantes.

**Criterios de aceptación:**
- Campos obligatorios: `SKU`, `Nombre`, `Categoría`, `Unidad de medida`, `Precio unitario (>= 0)`, `Stock actual (>= 0)` y `Stock mínimo (>= 0)`.
- Campos opcionales: `Código de barras`, `Marca`, `Descripción técnica` y `Ubicación física`.
- Si el `SKU` o el `Código de barras` ya existen en otro producto, el sistema bloquea el guardado e indica qué campo está duplicado.
- Si la unidad seleccionada tiene `permite_decimales = false` (ej. `Pieza`) e ingreso `2.5` en stock, el sistema rechaza el valor y solicita un número entero.
- Si la unidad tiene `permite_decimales = true` (ej. `Metro`), puedo ingresar cantidades como `12.5` o `0.75`.

---

### HU-04: Buscar y filtrar productos rápidamente
**Como** usuario de mostrador o almacén,  
**quiero** buscar productos por nombre, SKU, código de barras o marca y filtrarlos por categoría o nivel de stock,  
**para** verificar en segundos si hay existencia, cuánto cuesta y dónde está ubicado.

**Criterios de aceptación:**
- Al escribir en el buscador, los resultados se filtran por coincidencia parcial en `nombre`, `SKU`, `marca` o `codigo_barras`.
- Puedo combinar la búsqueda de texto con filtros de `Categoría`, `Estado de stock` (`Disponible`, `Stock bajo`, `Agotado`) y `Estado del producto` (`Activo` / `Inactivo`).
- Cada fila o tarjeta muestra claramente: `SKU`, `Nombre`, `Categoría`, `Ubicación`, `Precio unitario`, `Stock actual + abreviatura de unidad` e indicador visual de estado de stock.
- Si no hay coincidencias, se muestra un estado vacío claro con opción para limpiar filtros.

---

### HU-05: Editar y desactivar productos sin perder historial
**Como** encargado de almacén,  
**quiero** actualizar el precio, ubicación o datos descriptivos de un producto, o desactivarlo si deja de trabajarse,  
**para** mantener el catálogo al día sin alterar comprobantes ni movimientos pasados.

**Criterios de aceptación:**
- Puedo editar nombre, descripción, marca, ubicación, categoría, stock mínimo y precio unitario.
- Actualizar el precio unitario o el nombre **no modifica** los precios ni nombres guardados en comprobantes emitidos anteriormente.
- Al desactivar un producto, deja de aparecer como opción seleccionable en nuevos comprobantes, pero sigue visible en el historial y en comprobantes antiguos.

---

### HU-06: Visualizar alertas de stock bajo y productos agotados
**Como** encargado de almacén,  
**quiero** ver de inmediato qué productos están agotados o por debajo de su stock mínimo,  
**para** planificar reposiciones antes de quedarme sin mercancía.

**Criterios de aceptación:**
- En el panel de inicio (Dashboard) se muestran contadores exactos de: total de productos activos, productos con stock bajo (`0 < stock_actual <= stock_minimo`) y productos agotados (`stock_actual = 0`).
- El dashboard incluye una lista rápida de productos que requieren atención ordenados por urgencia (primero agotados, luego stock bajo).
- En todo el sistema los colores de alerta son consistentes: rojo (agotado), ámbar (stock bajo), verde (normal).

---

## Épica 3: Control de Stock y Movimientos (Kardex)

### HU-07: Registrar entradas, salidas manuales y ajustes de inventario
**Como** encargado de almacén,  
**quiero** registrar ingresos por reposición, salidas internas/mermas y ajustes por conteo físico con un motivo,  
**para** mantener el stock exacto y saber por qué cambió en cada ocasión.

**Criterios de aceptación:**
- Al registrar una **Entrada**, la cantidad debe ser mayor a `0`, respetar la regla de decimales de la unidad y sumarse al `stock_actual`.
- Al registrar una **Salida manual**, si la cantidad supera el `stock_actual`, el sistema rechaza la operación con un mensaje claro (sin permitir stock negativo).
- Al registrar un **Ajuste**, el usuario ingresa el nuevo stock contado y un motivo obligatorio; el sistema calcula y guarda la diferencia, el `stock_anterior` y el `stock_resultante`.
- Cada movimiento guarda fecha/hora, tipo, cantidad, stock anterior, stock resultante y motivo.

---

### HU-08: Consultar el historial de movimientos (Kardex)
**Como** encargado de almacén,  
**quiero** revisar todos los movimientos de un producto o del almacén completo por rango de fechas,  
**para** auditar entradas, salidas manuales, emisiones de comprobantes y anulaciones.

**Criterios de aceptación:**
- Puedo filtrar el historial por producto, tipo de movimiento (`ENTRADA`, `SALIDA`, `AJUSTE`) y rango de fechas.
- Los movimientos originados por un comprobante muestran el número de comprobante (ej. `NV-000015`) con enlace directo a su detalle.
- Los registros del historial son de solo lectura (no tienen botón de editar ni borrar).

---

## Épica 4: Emisión de Comprobantes / Notas de Venta (PDF)

### HU-09: Emitir un comprobante / nota de venta con descuento automático de stock
**Como** usuario de mostrador,  
**quiero** crear un comprobante agregando productos y cantidades con cálculo automático de subtotales y total,  
**para** entregar un respaldo al cliente y descontar automáticamente las existencias del inventario.

**Criterios de aceptación:**
- Puedo buscar y agregar uno o más productos **activos** al comprobante.
- Si intento agregar el mismo producto dos veces, el sistema suma la cantidad en la misma línea (o avisa claramente para evitar duplicados confusos).
- Para cada línea se valida que la cantidad sea mayor a `0`, cumpla la regla de decimales de la unidad y no supere el `stock_actual` disponible.
- El sistema calcula automáticamente `subtotal_linea = cantidad × precio_unitario` (redondeado a 2 decimales) y `total = suma de subtotales`.
- Puedo ingresar opcionalmente datos de referencia del cliente (nombre y documento/teléfono) y observaciones.
- Al pulsar **"Emitir comprobante"**:
  1. Se revalida el stock en el servidor para todos los ítems.
  2. Si algún ítem ya no tiene stock suficiente, se cancela la operación completa y se indica qué producto falló (sin descontar nada).
  3. Si todo es válido, en una sola transacción se crea el comprobante con número correlativo único (`NV-000001`), se guardan los *snapshots* de nombre/unidad/precio, se descuenta el stock de cada producto y se crea el registro `SALIDA` en el Kardex.

---

### HU-10: Generar, descargar e imprimir el comprobante en PDF
**Como** usuario de mostrador,  
**quiero** generar e imprimir un PDF limpio del comprobante recién emitido (o de cualquiera anterior),  
**para** entregárselo impreso o enviárselo digitalmente al cliente.

**Criterios de aceptación:**
- El PDF muestra: nombre y datos de la ferretería, título claro (`NOTA DE VENTA / COMPROBANTE INTERNO`), número correlativo, fecha y hora de emisión, datos del cliente (si se llenaron), tabla de ítems (`Cant.`, `Unidad`, `Descripción`, `P. Unit.`, `Subtotal`), total general y leyenda informativa (`Documento interno sin validez fiscal`).
- Si el comprobante está en estado `ANULADO`, el PDF muestra claramente la marca o leyenda `ANULADO`.
- Puedo descargar o abrir para impresión el PDF tanto inmediatamente después de emitir como desde el historial de comprobantes.

---

### HU-11: Consultar historial y anular un comprobante emitido
**Como** encargado de almacén,  
**quiero** consultar comprobantes anteriores y anular uno si hubo un error o devolución total,  
**para** corregir el error de forma transparente y devolver automáticamente los productos al stock.

**Criterios de aceptación:**
- Puedo listar todos los comprobantes ordenados del más reciente al más antiguo y filtrarlos por número correlativo, rango de fechas o estado (`EMITIDO` / `ANULADO`).
- Solo un comprobante en estado `EMITIDO` puede anularse, y el sistema exige ingresar un **motivo de anulación** obligatorio.
- Al confirmar la anulación, en una sola transacción:
  1. El comprobante pasa a estado `ANULADO` guardando el motivo y fecha de anulación.
  2. Se devuelve al `stock_actual` la cantidad exacta de cada ítem del comprobante.
  3. Se registran los movimientos correspondientes en el Kardex (`ENTRADA` con referencia a la anulación del comprobante).
- Un comprobante ya `ANULADO` no puede volver a anularse ni editarse.
