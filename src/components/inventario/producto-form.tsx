"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowLeft, Camera, ImagePlus, Trash2, Upload } from "lucide-react";
import { CURRENCY_SYMBOL } from "@/lib/utils";
import { compressImageFile } from "@/lib/image-compress";
import { createProducto, updateProducto } from "@/app/productos/actions";

export interface CategoriaSelectOption {
  id: number;
  nombre: string;
  activo: boolean;
}

export interface UnidadSelectOption {
  id: number;
  nombre: string;
  abreviatura: string;
  permiteDecimales: boolean;
  activo: boolean;
}

export interface ProveedorSelectOption {
  id: number;
  nombre: string;
  activo: boolean;
}

export interface ProductoInitialValues {
  id: number;
  sku: string;
  codigoBarras: string;
  nombre: string;
  descripcion: string;
  marca: string;
  ubicacion: string;
  imagenUrl: string;
  categoriaId: number;
  unidadMedidaId: number;
  proveedorId: number | null;
  precioUnitario: string;
  stockActual: string;
  stockMinimo: string;
}

export function ProductoForm({
  categorias,
  unidades,
  proveedores = [],
  initial,
}: {
  categorias: CategoriaSelectOption[];
  unidades: UnidadSelectOption[];
  proveedores?: ProveedorSelectOption[];
  initial?: ProductoInitialValues;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [sku, setSku] = useState(initial?.sku ?? "");
  const [codigoBarras, setCodigoBarras] = useState(initial?.codigoBarras ?? "");
  const [nombre, setNombre] = useState(initial?.nombre ?? "");
  const [marca, setMarca] = useState(initial?.marca ?? "");
  const [descripcion, setDescripcion] = useState(initial?.descripcion ?? "");
  const [ubicacion, setUbicacion] = useState(initial?.ubicacion ?? "");
  const [imagenUrl, setImagenUrl] = useState(initial?.imagenUrl ?? "");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [categoriaId, setCategoriaId] = useState<string>(
    initial ? String(initial.categoriaId) : String(categorias[0]?.id ?? "")
  );
  const [unidadMedidaId, setUnidadMedidaId] = useState<string>(
    initial ? String(initial.unidadMedidaId) : String(unidades[0]?.id ?? "")
  );
  const [proveedorId, setProveedorId] = useState<string>(
    initial?.proveedorId ? String(initial.proveedorId) : ""
  );
  const [precioUnitario, setPrecioUnitario] = useState(
    initial?.precioUnitario ?? "0.00"
  );
  const [stockActual, setStockActual] = useState(initial?.stockActual ?? "0");
  const [stockMinimo, setStockMinimo] = useState(initial?.stockMinimo ?? "0");

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const selectedUnidad = unidades.find(
    (u) => String(u.id) === unidadMedidaId
  );
  const permiteDecimales = selectedUnidad?.permiteDecimales ?? false;
  const qtyStep = permiteDecimales ? "0.001" : "1";

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setUploadingImage(true);
    try {
      const processedFile = await compressImageFile(file);
      const formData = new FormData();
      formData.append("file", processedFile);

      const res = await fetch("/api/uploads/productos", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };

      if (!res.ok || !json.url) {
        setUploadError(json.error || "No se pudo subir la imagen.");
        return;
      }
      setImagenUrl(json.url);
    } catch {
      setUploadError("Error de conexión al subir la imagen.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const payload = {
        sku,
        codigoBarras,
        nombre,
        descripcion,
        marca,
        ubicacion,
        imagenUrl,
        categoriaId,
        unidadMedidaId,
        proveedorId: proveedorId ? Number(proveedorId) : null,
        precioUnitario,
        stockActual,
        stockMinimo,
      };

      const res = initial
        ? await updateProducto(initial.id, payload)
        : await createProducto(payload);

      if (!res.ok) {
        setError(res.error);
        setFieldErrors(res.fieldErrors ?? {});
        return;
      }

      router.push("/productos");
      router.refresh();
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <Link
            href="/productos"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al catálogo
          </Link>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            {initial ? `Editar producto · ${initial.sku}` : "Nuevo producto"}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {/* Bloque 1: Identificación */}
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3">
            <h2 className="text-sm font-semibold text-slate-900">
              1. Identificación
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="prod-nombre"
                className="block text-xs font-medium text-slate-700"
              >
                Nombre del producto <span className="text-red-600">*</span>
              </label>
              <input
                id="prod-nombre"
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Cable eléctrico THW calibre 12 rojo"
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              {fieldErrors.nombre && (
                <p className="text-xs text-red-600">{fieldErrors.nombre}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-sku"
                className="block text-xs font-medium text-slate-700"
              >
                Código SKU <span className="text-red-600">*</span>
              </label>
              <input
                id="prod-sku"
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value.toUpperCase())}
                placeholder="Ej. ELE-CAB-012"
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-sm uppercase text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              {fieldErrors.sku && (
                <p className="text-xs text-red-600">{fieldErrors.sku}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-barcode"
                className="block text-xs font-medium text-slate-700"
              >
                Código de barras (opcional)
              </label>
              <input
                id="prod-barcode"
                type="text"
                value={codigoBarras}
                onChange={(e) => setCodigoBarras(e.target.value)}
                placeholder="EAN / UPC del fabricante"
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              {fieldErrors.codigoBarras && (
                <p className="text-xs text-red-600">
                  {fieldErrors.codigoBarras}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-categoria"
                className="block text-xs font-medium text-slate-700"
              >
                Categoría <span className="text-red-600">*</span>
              </label>
              <select
                id="prod-categoria"
                required
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value)}
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              >
                {categorias.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.nombre}
                    {!c.activo ? " (Inactiva)" : ""}
                  </option>
                ))}
              </select>
              {fieldErrors.categoriaId && (
                <p className="text-xs text-red-600">
                  {fieldErrors.categoriaId}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-marca"
                className="block text-xs font-medium text-slate-700"
              >
                Marca (opcional)
              </label>
              <input
                id="prod-marca"
                type="text"
                value={marca}
                onChange={(e) => setMarca(e.target.value)}
                placeholder="Ej. Truper, Pretul, Volteck"
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              {fieldErrors.marca && (
                <p className="text-xs text-red-600">{fieldErrors.marca}</p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="prod-desc"
                className="block text-xs font-medium text-slate-700"
              >
                Descripción técnica (opcional)
              </label>
              <textarea
                id="prod-desc"
                rows={2}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Medida, material, calibre, color o presentación"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              {fieldErrors.descripcion && (
                <p className="text-xs text-red-600">
                  {fieldErrors.descripcion}
                </p>
              )}
            </div>

            {/* Imagen del producto */}
            <div className="space-y-2 sm:col-span-2 border-t border-slate-100 pt-4">
              <label className="block text-xs font-medium text-slate-700">
                Imagen del producto (opcional)
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
                  {imagenUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagenUrl}
                      alt={nombre || "Vista previa"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-6 w-6 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50">
                      <Camera className="h-3.5 w-3.5" />
                      {uploadingImage ? "Procesando..." : "Tomar foto"}
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleImageFileChange}
                        disabled={uploadingImage}
                        className="sr-only"
                      />
                    </label>
                    <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingImage ? "Subiendo..." : "Subir archivo"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        disabled={uploadingImage}
                        className="sr-only"
                      />
                    </label>
                    {imagenUrl && (
                      <button
                        type="button"
                        onClick={() => setImagenUrl("")}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Quitar
                      </button>
                    )}
                    <span className="text-[11px] text-slate-500">
                      Se comprime automáticamente antes de subir
                    </span>
                  </div>

                  <input
                    id="prod-imagen-url"
                    type="text"
                    value={imagenUrl}
                    onChange={(e) => setImagenUrl(e.target.value)}
                    placeholder="O pega una URL directa (https://...)"
                    className="h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                  {uploadError && (
                    <p className="text-xs text-red-600">{uploadError}</p>
                  )}
                  {fieldErrors.imagenUrl && (
                    <p className="text-xs text-red-600">
                      {fieldErrors.imagenUrl}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bloque 2: Precio, medición y stock */}
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3">
            <h2 className="text-sm font-semibold text-slate-900">
              2. Precio, medición y stock
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="prod-unidad"
                className="block text-xs font-medium text-slate-700"
              >
                Unidad de medida <span className="text-red-600">*</span>
              </label>
              <select
                id="prod-unidad"
                required
                value={unidadMedidaId}
                onChange={(e) => setUnidadMedidaId(e.target.value)}
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              >
                {unidades.map((u) => (
                  <option key={u.id} value={String(u.id)}>
                    {u.nombre} ({u.abreviatura})
                    {u.permiteDecimales ? " · Decimales" : " · Enteros"}
                    {!u.activo ? " (Inactiva)" : ""}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500">
                {permiteDecimales
                  ? "Esta unidad permite cantidades decimales (hasta 3 decimales, ej. 2.5)."
                  : "Esta unidad admite únicamente cantidades enteras (ej. 1, 5, 12)."}
              </p>
              {fieldErrors.unidadMedidaId && (
                <p className="text-xs text-red-600">
                  {fieldErrors.unidadMedidaId}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-precio"
                className="block text-xs font-medium text-slate-700"
              >
                Precio de venta unitario ({CURRENCY_SYMBOL}){" "}
                <span className="text-red-600">*</span>
              </label>
              <input
                id="prod-precio"
                type="number"
                required
                min="0"
                step="0.01"
                value={precioUnitario}
                onChange={(e) => setPrecioUnitario(e.target.value)}
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              {fieldErrors.precioUnitario && (
                <p className="text-xs text-red-600">
                  {fieldErrors.precioUnitario}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-stock-actual"
                className="block text-xs font-medium text-slate-700"
              >
                Stock actual{" "}
                {selectedUnidad ? `(${selectedUnidad.abreviatura})` : ""}{" "}
                <span className="text-red-600">*</span>
              </label>
              <input
                id="prod-stock-actual"
                type="number"
                required
                min="0"
                step={qtyStep}
                value={stockActual}
                readOnly={Boolean(initial)}
                onChange={(e) => setStockActual(e.target.value)}
                className={
                  initial
                    ? "h-9 w-full cursor-not-allowed rounded-md border border-slate-200 bg-slate-100 px-3 font-mono text-sm tabular-nums text-slate-600"
                    : "h-9 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                }
              />
              {initial && (
                <p className="text-[11px] text-slate-500">
                  Para modificar existencias usa{" "}
                  <Link
                    href="/movimientos"
                    className="font-medium text-orange-700 hover:underline"
                  >
                    Movimientos (Kardex)
                  </Link>{" "}
                  o emite un comprobante.
                </p>
              )}
              {fieldErrors.stockActual && (
                <p className="text-xs text-red-600">
                  {fieldErrors.stockActual}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-stock-min"
                className="block text-xs font-medium text-slate-700"
              >
                Stock mínimo de alerta{" "}
                {selectedUnidad ? `(${selectedUnidad.abreviatura})` : ""}{" "}
                <span className="text-red-600">*</span>
              </label>
              <input
                id="prod-stock-min"
                type="number"
                required
                min="0"
                step={qtyStep}
                value={stockMinimo}
                onChange={(e) => setStockMinimo(e.target.value)}
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              {fieldErrors.stockMinimo && (
                <p className="text-xs text-red-600">
                  {fieldErrors.stockMinimo}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Bloque 3: Almacenamiento y Proveedor */}
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-3">
            <h2 className="text-sm font-semibold text-slate-900">
              3. Almacenamiento y proveedor
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="prod-ubicacion"
                className="block text-xs font-medium text-slate-700"
              >
                Ubicación física en ferretería (opcional)
              </label>
              <input
                id="prod-ubicacion"
                type="text"
                value={ubicacion}
                onChange={(e) => setUbicacion(e.target.value)}
                placeholder="Ej. Pasillo A - Estante 3 - Caja 2"
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              {fieldErrors.ubicacion && (
                <p className="text-xs text-red-600">{fieldErrors.ubicacion}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-proveedor"
                className="block text-xs font-medium text-slate-700"
              >
                Proveedor habitual (opcional)
              </label>
              <select
                id="prod-proveedor"
                value={proveedorId}
                onChange={(e) => setProveedorId(e.target.value)}
                className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              >
                <option value="">Sin proveedor asignado</option>
                {proveedores.map((prov) => (
                  <option key={prov.id} value={String(prov.id)}>
                    {prov.nombre}
                    {!prov.activo ? " (Inactivo)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Link
            href="/productos"
            className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-9 items-center rounded-md bg-orange-600 px-5 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50"
          >
            {isPending
              ? "Guardando..."
              : initial
                ? "Guardar cambios"
                : "Registrar producto"}
          </button>
        </div>
      </form>
    </div>
  );
}
