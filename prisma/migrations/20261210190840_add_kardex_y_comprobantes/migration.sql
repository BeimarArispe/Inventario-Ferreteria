-- CreateTable
CREATE TABLE "comprobantes" (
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
    "anulado_en" DATETIME
);

-- CreateTable
CREATE TABLE "comprobante_detalles" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "comprobante_id" INTEGER NOT NULL,
    "producto_id" INTEGER NOT NULL,
    "nombre_producto_snapshot" TEXT NOT NULL,
    "unidad_abreviatura_snapshot" TEXT NOT NULL,
    "cantidad" DECIMAL NOT NULL,
    "precio_unitario_snapshot" DECIMAL NOT NULL,
    "subtotal_linea" DECIMAL NOT NULL,
    CONSTRAINT "comprobante_detalles_comprobante_id_fkey" FOREIGN KEY ("comprobante_id") REFERENCES "comprobantes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "comprobante_detalles_producto_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "movimientos_inventario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "producto_id" INTEGER NOT NULL,
    "comprobante_id" INTEGER,
    "tipo" TEXT NOT NULL,
    "cantidad" DECIMAL NOT NULL,
    "stock_anterior" DECIMAL NOT NULL,
    "stock_resultante" DECIMAL NOT NULL,
    "motivo" TEXT NOT NULL,
    "referencia" TEXT,
    "creado_en" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "movimientos_inventario_producto_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "movimientos_inventario_comprobante_id_fkey" FOREIGN KEY ("comprobante_id") REFERENCES "comprobantes" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "comprobantes_numero_correlativo_key" ON "comprobantes"("numero_correlativo");

-- CreateIndex
CREATE INDEX "comprobantes_fecha_emision_idx" ON "comprobantes"("fecha_emision");

-- CreateIndex
CREATE INDEX "comprobantes_estado_idx" ON "comprobantes"("estado");

-- CreateIndex
CREATE INDEX "comprobante_detalles_comprobante_id_idx" ON "comprobante_detalles"("comprobante_id");

-- CreateIndex
CREATE INDEX "comprobante_detalles_producto_id_idx" ON "comprobante_detalles"("producto_id");

-- CreateIndex
CREATE INDEX "movimientos_inventario_producto_id_idx" ON "movimientos_inventario"("producto_id");

-- CreateIndex
CREATE INDEX "movimientos_inventario_comprobante_id_idx" ON "movimientos_inventario"("comprobante_id");

-- CreateIndex
CREATE INDEX "movimientos_inventario_creado_en_idx" ON "movimientos_inventario"("creado_en");
