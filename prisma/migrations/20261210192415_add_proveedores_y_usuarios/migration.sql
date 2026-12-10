-- CreateTable
CREATE TABLE "proveedores" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "telefono" TEXT,
    "correo" TEXT,
    "notas" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "rol" TEXT NOT NULL DEFAULT 'ALMACENERO',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_comprobantes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "numero_correlativo" TEXT NOT NULL,
    "fecha_emision" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cliente_nombre" TEXT,
    "cliente_documento" TEXT,
    "subtotal" DECIMAL NOT NULL,
    "total" DECIMAL NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'EMITIDO',
    "observaciones" TEXT,
    "motivo_anulacion" TEXT,
    "anulado_en" DATETIME,
    "usuario_id" INTEGER,
    CONSTRAINT "comprobantes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_comprobantes" ("anulado_en", "cliente_documento", "cliente_nombre", "estado", "fecha_emision", "id", "motivo_anulacion", "numero_correlativo", "observaciones", "subtotal", "total") SELECT "anulado_en", "cliente_documento", "cliente_nombre", "estado", "fecha_emision", "id", "motivo_anulacion", "numero_correlativo", "observaciones", "subtotal", "total" FROM "comprobantes";
DROP TABLE "comprobantes";
ALTER TABLE "new_comprobantes" RENAME TO "comprobantes";
CREATE UNIQUE INDEX "comprobantes_numero_correlativo_key" ON "comprobantes"("numero_correlativo");
CREATE INDEX "comprobantes_fecha_emision_idx" ON "comprobantes"("fecha_emision");
CREATE INDEX "comprobantes_estado_idx" ON "comprobantes"("estado");
CREATE TABLE "new_movimientos_inventario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "producto_id" INTEGER NOT NULL,
    "comprobante_id" INTEGER,
    "usuario_id" INTEGER,
    "tipo" TEXT NOT NULL,
    "cantidad" DECIMAL NOT NULL,
    "stock_anterior" DECIMAL NOT NULL,
    "stock_resultante" DECIMAL NOT NULL,
    "motivo" TEXT NOT NULL,
    "referencia" TEXT,
    "creado_en" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "movimientos_inventario_producto_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "movimientos_inventario_comprobante_id_fkey" FOREIGN KEY ("comprobante_id") REFERENCES "comprobantes" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "movimientos_inventario_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_movimientos_inventario" ("cantidad", "comprobante_id", "creado_en", "id", "motivo", "producto_id", "referencia", "stock_anterior", "stock_resultante", "tipo") SELECT "cantidad", "comprobante_id", "creado_en", "id", "motivo", "producto_id", "referencia", "stock_anterior", "stock_resultante", "tipo" FROM "movimientos_inventario";
DROP TABLE "movimientos_inventario";
ALTER TABLE "new_movimientos_inventario" RENAME TO "movimientos_inventario";
CREATE INDEX "movimientos_inventario_producto_id_idx" ON "movimientos_inventario"("producto_id");
CREATE INDEX "movimientos_inventario_comprobante_id_idx" ON "movimientos_inventario"("comprobante_id");
CREATE INDEX "movimientos_inventario_creado_en_idx" ON "movimientos_inventario"("creado_en");
CREATE TABLE "new_productos" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sku" TEXT NOT NULL,
    "codigo_barras" TEXT,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "marca" TEXT,
    "ubicacion" TEXT,
    "imagen_url" TEXT,
    "precio_unitario" DECIMAL NOT NULL DEFAULT 0,
    "stock_actual" DECIMAL NOT NULL DEFAULT 0,
    "stock_minimo" DECIMAL NOT NULL DEFAULT 0,
    "categoria_id" INTEGER NOT NULL,
    "unidad_medida_id" INTEGER NOT NULL,
    "proveedor_id" INTEGER,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" DATETIME NOT NULL,
    CONSTRAINT "productos_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "productos_unidad_medida_id_fkey" FOREIGN KEY ("unidad_medida_id") REFERENCES "unidades_medida" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "productos_proveedor_id_fkey" FOREIGN KEY ("proveedor_id") REFERENCES "proveedores" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_productos" ("activo", "actualizado_en", "categoria_id", "codigo_barras", "creado_en", "descripcion", "id", "imagen_url", "marca", "nombre", "precio_unitario", "sku", "stock_actual", "stock_minimo", "ubicacion", "unidad_medida_id") SELECT "activo", "actualizado_en", "categoria_id", "codigo_barras", "creado_en", "descripcion", "id", "imagen_url", "marca", "nombre", "precio_unitario", "sku", "stock_actual", "stock_minimo", "ubicacion", "unidad_medida_id" FROM "productos";
DROP TABLE "productos";
ALTER TABLE "new_productos" RENAME TO "productos";
CREATE UNIQUE INDEX "productos_sku_key" ON "productos"("sku");
CREATE UNIQUE INDEX "productos_codigo_barras_key" ON "productos"("codigo_barras");
CREATE INDEX "productos_categoria_id_idx" ON "productos"("categoria_id");
CREATE INDEX "productos_unidad_medida_id_idx" ON "productos"("unidad_medida_id");
CREATE INDEX "productos_proveedor_id_idx" ON "productos"("proveedor_id");
CREATE INDEX "productos_nombre_idx" ON "productos"("nombre");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "proveedores_nombre_key" ON "proveedores"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");
