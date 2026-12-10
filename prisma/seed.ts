import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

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

  console.log(
    `Seed completado: ${unidadesBase.length} unidades y ${categoriasBase.length} categorías listas.`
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
