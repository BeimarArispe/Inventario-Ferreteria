import { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

const proveedoresBase = [
  {
    nombre: "Distribuidora Ferretera Central",
    telefono: "700-11223",
    correo: "pedidos@ferreteracentral.example",
    notas: "Herramientas manuales, eléctricas y tornillería.",
  },
  {
    nombre: "Importadora Eléctrica del Sur",
    telefono: "700-44556",
    correo: "ventas@electricasur.example",
    notas: "Cables, cintas y material eléctrico.",
  },
  {
    nombre: "Comercializadora Plomería y Obra",
    telefono: "700-77889",
    correo: "contacto@plomeriayobra.example",
    notas: "Tuberías PVC, teflón, cemento y pinturas.",
  },
];

const unidadesBase = [
  { nombre: "Pieza", abreviatura: "pz", permiteDecimales: false },
  { nombre: "Caja", abreviatura: "cj", permiteDecimales: false },
  { nombre: "Juego", abreviatura: "jgo", permiteDecimales: false },
  { nombre: "Bolsa", abreviatura: "bls", permiteDecimales: false },
  { nombre: "Rollo", abreviatura: "rll", permiteDecimales: false },
  { nombre: "Metro", abreviatura: "m", permiteDecimales: true },
  { nombre: "Kilogramo", abreviatura: "kg", permiteDecimales: true },
  { nombre: "Litro", abreviatura: "lt", permiteDecimales: true },
];

const categoriasBase = [
  {
    nombre: "Herramientas Manuales",
    descripcion: "Martillos, destornilladores, llaves, alicates y prensas.",
  },
  {
    nombre: "Herramientas Eléctricas",
    descripcion: "Taladros, amoladoras, sierras y accesorios eléctricos.",
  },
  {
    nombre: "Tornillería y Fijación",
    descripcion: "Tornillos, pernos, tuercas, arandelas, clavos y tarugos.",
  },
  {
    nombre: "Electricidad",
    descripcion: "Cables, interruptores, tomacorrientes, cinta aislante y térmicos.",
  },
  {
    nombre: "Plomería",
    descripcion: "Tuberías PVC, codos, llaves de paso, teflón y grifería.",
  },
  {
    nombre: "Pinturas y Adhesivos",
    descripcion: "Látex, esmaltes, solventes, brochas, rodillos y siliconas.",
  },
  {
    nombre: "Materiales de Construcción",
    descripcion: "Cemento, yeso, mallas, discos de corte y abrasivos.",
  },
  {
    nombre: "Seguridad Industrial",
    descripcion: "Guantes, lentes de protección, cascos y mascarillas.",
  },
];

const productosDemo = [
  {
    sku: "HM-MAR-016",
    codigoBarras: "7501206600161",
    nombre: "Martillo carpintero uña curva 16 oz",
    marca: "Truper",
    descripcion: "Mango de fibra de vidrio antideslizante, cabeza forjada.",
    ubicacion: "Pasillo A - Estante 1",
    categoria: "Herramientas Manuales",
    unidadAbr: "pz",
    precioUnitario: 68.0,
    stockActual: 14,
    stockMinimo: 4,
  },
  {
    sku: "HM-DES-006",
    codigoBarras: "7501206600246",
    nombre: "Juego de destornilladores 6 piezas (plano y estrella)",
    marca: "Pretul",
    descripcion: "Punta imantada en acero cromo-vanadio.",
    ubicacion: "Pasillo A - Estante 2",
    categoria: "Herramientas Manuales",
    unidadAbr: "jgo",
    precioUnitario: 55.0,
    stockActual: 9,
    stockMinimo: 3,
  },
  {
    sku: "HE-TAL-650",
    codigoBarras: "7501206612652",
    nombre: "Taladro percutor 1/2\" 650W velocidad variable",
    marca: "Bosch",
    descripcion: "Uso profesional, incluye mango auxiliar y tope de profundidad.",
    ubicacion: "Vitrina Principal - Nivel 2",
    categoria: "Herramientas Eléctricas",
    unidadAbr: "pz",
    precioUnitario: 540.0,
    stockActual: 3,
    stockMinimo: 2,
  },
  {
    sku: "HE-DIS-450",
    codigoBarras: null,
    nombre: "Disco de corte fino para metal 4-1/2\" x 1 mm",
    marca: "Norton",
    descripcion: "Corte limpio en acero inoxidable y hierro.",
    ubicacion: "Pasillo B - Estante 1",
    categoria: "Materiales de Construcción",
    unidadAbr: "pz",
    precioUnitario: 9.5,
    stockActual: 45,
    stockMinimo: 15,
  },
  {
    sku: "TOR-CLA-025",
    codigoBarras: null,
    nombre: "Clavo con cabeza 2-1/2\" galvanizado (a granel)",
    marca: "Genérico",
    descripcion: "Venta fraccionada por kilogramo.",
    ubicacion: "Pasillo C - Gaveta 4",
    categoria: "Tornillería y Fijación",
    unidadAbr: "kg",
    precioUnitario: 22.0,
    stockActual: 18.5,
    stockMinimo: 5.0,
  },
  {
    sku: "TOR-DRY-100",
    codigoBarras: "7501206644103",
    nombre: "Tornillo drywall punta fina 6 x 1-1/4\" (caja x 100)",
    marca: "Fiero",
    descripcion: "Acabado fosfatado negro para tabiquería seca.",
    ubicacion: "Pasillo C - Estante 2",
    categoria: "Tornillería y Fijación",
    unidadAbr: "cj",
    precioUnitario: 28.5,
    stockActual: 2,
    stockMinimo: 5,
  },
  {
    sku: "ELE-CAB-012",
    codigoBarras: null,
    nombre: "Cable eléctrico THW calibre 12 AWG rojo",
    marca: "Indeco",
    descripcion: "Conductor de cobre 100%, aislamiento termoplástico 600V.",
    ubicacion: "Pasillo D - Bobina 2",
    categoria: "Electricidad",
    unidadAbr: "m",
    precioUnitario: 6.5,
    stockActual: 145.5,
    stockMinimo: 30.0,
  },
  {
    sku: "ELE-CIN-018",
    codigoBarras: "7501206688183",
    nombre: "Cinta aislante PVC negra 18 m",
    marca: "3M",
    descripcion: "Alta adherencia y retardante de flama.",
    ubicacion: "Mostrador - Caja 1",
    categoria: "Electricidad",
    unidadAbr: "pz",
    precioUnitario: 12.0,
    stockActual: 32,
    stockMinimo: 10,
  },
  {
    sku: "PLO-TUB-050",
    codigoBarras: null,
    nombre: "Tubería PVC presión 1/2\" clase 10 (por metro)",
    marca: "Tigre",
    descripcion: "Para agua fría, corte a medida por metro.",
    ubicacion: "Patio Posterior - Rack 1",
    categoria: "Plomería",
    unidadAbr: "m",
    precioUnitario: 8.0,
    stockActual: 42.0,
    stockMinimo: 15.0,
  },
  {
    sku: "PLO-TEF-012",
    codigoBarras: "7501206677125",
    nombre: "Cinta teflón 1/2\" x 10 m alta densidad",
    marca: "Foset",
    descripcion: "Sellado de roscas en conexiones de agua y gas.",
    ubicacion: "Pasillo E - Estante 3",
    categoria: "Plomería",
    unidadAbr: "pz",
    precioUnitario: 4.5,
    stockActual: 0,
    stockMinimo: 12,
  },
  {
    sku: "PIN-THI-001",
    codigoBarras: null,
    nombre: "Thinner acrílico estándar (fraccionado)",
    marca: "Monopol",
    descripcion: "Diluyente para esmaltes y limpieza de brochas.",
    ubicacion: "Zona Ventilada - Tambor 1",
    categoria: "Pinturas y Adhesivos",
    unidadAbr: "lt",
    precioUnitario: 26.0,
    stockActual: 12.25,
    stockMinimo: 5.0,
  },
  {
    sku: "PIN-BRO-003",
    codigoBarras: "7501206699035",
    nombre: "Brocha cerda natural 3\" mango madera",
    marca: "Truper",
    descripcion: "Apta para pinturas látex, esmaltes y barnices.",
    ubicacion: "Pasillo F - Colgador 3",
    categoria: "Pinturas y Adhesivos",
    unidadAbr: "pz",
    precioUnitario: 18.0,
    stockActual: 4,
    stockMinimo: 6,
  },
  {
    sku: "CON-CEM-050",
    codigoBarras: null,
    nombre: "Cemento Portland IP-30 bolsa 50 kg",
    marca: "Fancesa",
    descripcion: "Uso general en hormigón, revoques y albañilería.",
    ubicacion: "Bodega Fondo - Pallet 1",
    categoria: "Materiales de Construcción",
    unidadAbr: "bls",
    precioUnitario: 58.0,
    stockActual: 25,
    stockMinimo: 10,
  },
  {
    sku: "SEG-GUA-009",
    codigoBarras: "7501206655093",
    nombre: "Guantes de trabajo palma nitrilo talla L",
    marca: "Steelpro",
    descripcion: "Resistentes a la abrasión y buen agarre en seco.",
    ubicacion: "Pasillo G - Estante 1",
    categoria: "Seguridad Industrial",
    unidadAbr: "pz",
    precioUnitario: 16.5,
    stockActual: 20,
    stockMinimo: 8,
  },
];

async function main() {
  for (const unidad of unidadesBase) {
    await prisma.unidadMedida.upsert({
      where: { abreviatura: unidad.abreviatura },
      update: {},
      create: unidad,
    });
  }

  for (const categoria of categoriasBase) {
    await prisma.categoria.upsert({
      where: { nombre: categoria.nombre },
      update: {},
      create: categoria,
    });
  }

  for (const prov of proveedoresBase) {
    await prisma.proveedor.upsert({
      where: { nombre: prov.nombre },
      update: {},
      create: prov,
    });
  }

  await prisma.usuario.upsert({
    where: { email: "admin@ferreteria.local" },
    update: {},
    create: {
      nombre: "Administrador",
      email: "admin@ferreteria.local",
      passwordHash: hashPassword("admin1234"),
      rol: "ADMIN",
    },
  });

  const [categoriasDb, unidadesDb] = await Promise.all([
    prisma.categoria.findMany(),
    prisma.unidadMedida.findMany(),
  ]);

  const catMap = new Map(categoriasDb.map((c) => [c.nombre, c.id]));
  const uniMap = new Map(unidadesDb.map((u) => [u.abreviatura, u.id]));

  let creados = 0;

  for (const p of productosDemo) {
    const existing = await prisma.producto.findUnique({
      where: { sku: p.sku },
      select: { id: true },
    });
    if (existing) continue;

    const categoriaId = catMap.get(p.categoria);
    const unidadMedidaId = uniMap.get(p.unidadAbr);
    if (!categoriaId || !unidadMedidaId) continue;

    await prisma.$transaction(async (tx) => {
      const created = await tx.producto.create({
        data: {
          sku: p.sku,
          codigoBarras: p.codigoBarras,
          nombre: p.nombre,
          marca: p.marca,
          descripcion: p.descripcion,
          ubicacion: p.ubicacion,
          precioUnitario: p.precioUnitario,
          stockActual: p.stockActual,
          stockMinimo: p.stockMinimo,
          categoriaId,
          unidadMedidaId,
        },
        select: { id: true },
      });

      if (p.stockActual > 0) {
        await tx.movimientoInventario.create({
          data: {
            productoId: created.id,
            tipo: "ENTRADA",
            cantidad: p.stockActual,
            stockAnterior: 0,
            stockResultante: p.stockActual,
            motivo: "Stock inicial (carga de catálogo)",
          },
        });
      }
    });

    creados++;
  }

  console.log(
    `Seed completado: ${unidadesBase.length} unidades, ${categoriasBase.length} categorías y ${creados} productos nuevos creados.`
  );
}

main()
  .catch((error) => {
    console.error("Error ejecutando seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
