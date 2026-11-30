const categorias = [
  { id: 1, nombre: 'Huevos y Lácteos' },
  { id: 2, nombre: 'Verduras y Hortalizas' },
  { id: 3, nombre: 'Condimentos y Salsas' },
  { id: 4, nombre: 'Legumbres y Cereales' },
  { id: 5, nombre: 'Carnes y Pescados' }
];

const alimentos = [
  {
    id: 1,
    nombre: 'Huevos',
    categoriaId: 1,
    cantidad: '6 unidades',
    caducidad: '2026-11-28',
    ubicacion: 'Nevera',
    notas: 'Huevos camperos talla L.'
  },
  {
    id: 2,
    nombre: 'Tomate Frito',
    categoriaId: 3,
    cantidad: '1 bote (400g)',
    caducidad: '2027-03-15',
    ubicacion: 'Despensa',
    notas: 'Estilo casero en tarro de cristal.'
  },
  {
    id: 3,
    nombre: 'Orégano',
    categoriaId: 3,
    cantidad: '1 frasco',
    caducidad: '2027-08-01',
    ubicacion: 'Especiero',
    notas: 'Orégano seco en hoja.'
  },
  {
    id: 4,
    nombre: 'Patatas',
    categoriaId: 2,
    cantidad: '1.5 kg',
    caducidad: '2026-12-05',
    ubicacion: 'Despensa',
    notas: 'Patata blanca para freír o cocer.'
  },
  {
    id: 5,
    nombre: 'Leche Entera',
    categoriaId: 1,
    cantidad: '2 bricks (1L)',
    caducidad: '2026-12-20',
    ubicacion: 'Despensa',
    notas: 'Abrir y conservar en frío.'
  },
  {
    id: 6,
    nombre: 'Arroz Redondo',
    categoriaId: 4,
    cantidad: '1 paquete (1kg)',
    caducidad: '2027-06-10',
    ubicacion: 'Despensa',
    notas: 'Ideal para paellas y guisos.'
  },
  {
    id: 7,
    nombre: 'Cebolla Dulce',
    categoriaId: 2,
    cantidad: '3 unidades',
    caducidad: '2026-11-30',
    ubicacion: 'Despensa',
    notas: 'Conservar en lugar seco y fresco.'
  },
  {
    id: 8,
    nombre: 'Pechuga de Pollo',
    categoriaId: 5,
    cantidad: '500 g',
    caducidad: '2026-11-22',
    ubicacion: 'Nevera',
    notas: 'Fileteada, consumir pronto.'
  },
  {
    id: 9,
    nombre: 'Queso Rallado',
    categoriaId: 1,
    cantidad: '1 bolsa (200g)',
    caducidad: '2026-12-12',
    ubicacion: 'Nevera',
    notas: 'Mezcla cuatro quesos.'
  },
  {
    id: 10,
    nombre: 'Aceite de Oliva Virgen Extra',
    categoriaId: 3,
    cantidad: '750 ml',
    caducidad: '2027-09-01',
    ubicacion: 'Despensa',
    notas: 'Botella de cristal oscuro.'
  },
  {
    id: 11,
    nombre: 'Zanahorias',
    categoriaId: 2,
    cantidad: '3 unidades',
    caducidad: '2026-11-28',
    ubicacion: 'Nevera',
    notas: 'Zanahorias de huerto'
  },
  {
    id: 12,
    nombre: 'Macarrones',
    categoriaId: 4,
    cantidad: '1 paquete (500g)',
    caducidad: '2027-05-15',
    ubicacion: 'Despensa',
    notas: 'Pasta de trigo duro.'
  },
  {
    id: 13,
    nombre: 'Atún en lata',
    categoriaId: 5,
    cantidad: '3 latas',
    caducidad: '2028-04-10',
    ubicacion: 'Despensa',
    notas: 'Atún claro en aceite de oliva'
  }
];