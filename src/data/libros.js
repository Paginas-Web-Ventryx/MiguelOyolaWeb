export const CONFIG = {
  whatsapp: '5493517163348',
  precio: 10000,
  pesoLibro: 350,
};

export const ENVIO = {
  extra: 1200,
  zonas: {
    amba:      { nombre: 'AMBA',          sucursal: 6500,  domicilio: 8500 },
    centro:    { nombre: 'Centro',        sucursal: 7800,  domicilio: 10200 },
    norte:     { nombre: 'Norte y Cuyo',  sucursal: 8900,  domicilio: 11800 },
    patagonia: { nombre: 'Patagonia',     sucursal: 10500, domicilio: 13900 },
  },
};

/* provincia → zona, y la letra del código postal argentino (CPA) de cada una */
export const PROVINCIAS = [
  ['CABA', 'amba', 'C'],
  ['Buenos Aires', 'amba', 'B'],
  ['Catamarca', 'norte', 'K'],
  ['Chaco', 'norte', 'H'],
  ['Chubut', 'patagonia', 'U'],
  ['Córdoba', 'centro', 'X'],
  ['Corrientes', 'norte', 'W'],
  ['Entre Ríos', 'centro', 'E'],
  ['Formosa', 'norte', 'P'],
  ['Jujuy', 'norte', 'Y'],
  ['La Pampa', 'centro', 'L'],
  ['La Rioja', 'norte', 'F'],
  ['Mendoza', 'norte', 'M'],
  ['Misiones', 'norte', 'N'],
  ['Neuquén', 'patagonia', 'Q'],
  ['Río Negro', 'patagonia', 'R'],
  ['Salta', 'norte', 'A'],
  ['San Juan', 'norte', 'J'],
  ['San Luis', 'centro', 'D'],
  ['Santa Cruz', 'patagonia', 'Z'],
  ['Santa Fe', 'centro', 'S'],
  ['Santiago del Estero', 'norte', 'G'],
  ['Tierra del Fuego', 'patagonia', 'V'],
  ['Tucumán', 'norte', 'T'],
];

export const CATS = {
  todos: 'Todos',
  fe: 'Vida y fe',
  proposito: 'Propósito y finanzas',
  jovenes: 'Jóvenes y soltería',
  familia: 'Familia y relaciones',
};

export const LIBROS = [
  {
    id: 'cuando',
    cat: 'fe',
    titulo: 'Cuando Dios responde sin responder',
    sub: 'El nuevo libro',
    foto: 'media/libro-cuando-dios.jpg',
    color: '#e3262b',
    nuevo: true,
    desc: 'Para los tiempos en que orás y parece que no pasa nada. Una mirada a cómo obra Dios en el silencio y en la espera.',
  },
  {
    id: 'ley',
    cat: 'fe',
    titulo: 'La ley y el orden',
    sub: 'Todo se ordena cuando escuchamos a Dios',
    foto: 'media/libro-la-ley-y-el-orden.jpg',
    color: '#1f7a4a',
    desc: 'Cuando ponemos la Palabra en primer lugar, lo demás encuentra su lugar. Un libro para ordenar la vida desde lo que Dios dice.',
  },
  {
    id: 'padre',
    cat: 'fe',
    titulo: 'Padre Nuestro',
    sub: 'Siguiendo el modelo de oración que Jesús nos enseñó',
    foto: 'media/libro-padre-nuestro.jpg',
    color: '#1b5fb8',
    desc: 'Frase por frase, la oración que Jesús enseñó a sus discípulos como guía para aprender a orar todos los días.',
  },
  {
    id: 'exito',
    cat: 'proposito',
    titulo: 'A propósito del éxito',
    sub: 'Prólogo por Carlos Belart',
    foto: 'media/libros/Al propsoito del exito.jpeg',
    color: '#d97724',
    desc: 'Principios prácticos para construir un crecimiento sano y con propósito, entendiendo qué es el verdadero éxito delante de Dios.',
  },
  {
    id: 'negocio',
    cat: 'proposito',
    titulo: 'El mejor negocio de tu vida',
    sub: 'En los negocios del Padre me es necesario estar',
    foto: 'media/libros/el mejor negocio de tu vida 2.jpeg',
    color: '#b5892e',
    desc: '¿Qué dice la Biblia sobre la prosperidad y las inversiones? Un desafío basado en las Escrituras para emprender en los negocios del Padre.',
  },
  {
    id: 'prosigo',
    cat: 'proposito',
    titulo: 'Prosigo a la meta',
    sub: 'Si lo puedes creer, lo puedes alcanzar',
    foto: 'media/libros/prosigo a la meta.jpeg',
    color: '#c82829',
    desc: 'Enfoque, perseverancia y fe para seguir avanzando hacia el llamado que Dios puso delante de vos, sin soltar la meta.',
  },
  {
    id: 'sacrificio',
    cat: 'proposito',
    titulo: 'Sacrificio de hoy, maravilla de mañana',
    sub: 'Prólogo por Sergio Belart',
    foto: 'media/libros/sacrificio de hoy maravilla de mañana.jpeg',
    color: '#256d48',
    desc: 'Las decisiones y entregas de hoy preparan el terreno para los milagros y frutos que Dios quiere hacer crecer mañana.',
  },
  {
    id: 'trascendentes',
    cat: 'proposito',
    titulo: 'Trascendentes',
    sub: 'No es ciencia ficción',
    foto: 'media/libros/trancendentes.jpeg',
    color: '#e0a800',
    desc: 'La historia de valientes que afectaron su generación. Un llamado a vivir con convicción para dejar una huella que perdure.',
  },
  {
    id: 'fe',
    cat: 'fe',
    titulo: 'Un paso más de fe',
    sub: 'Avanzar aun cuando no ves el final',
    foto: 'media/libros/un paso mas de fe.jpeg',
    color: '#265fa8',
    desc: 'Aliento práctico para animarse a dar el siguiente paso confiando en la fidelidad de Dios, incluso en medio de la incertidumbre.',
  },
  {
    id: 'conciencia',
    cat: 'fe',
    titulo: 'La conciencia bien limpia',
    sub: 'Paz interior y rectitud',
    foto: 'media/libros/la conciencia bine limpia.jpeg',
    color: '#1d8a7b',
    desc: 'Cómo cuidar el corazón, vivir en integridad y disfrutar de una conciencia tranquila delante de Dios y de las personas.',
  },
  {
    id: 'restauracion',
    cat: 'fe',
    titulo: 'De camino a la restauración',
    sub: 'Sanidad y nuevos comienzos',
    foto: 'media/libros/De camino a la restauracion.jpeg',
    color: '#4f772d',
    desc: 'Un recorrido de esperanza para quienes necesitan sanar heridas, levantarse y volver a caminar en el propósito de Dios.',
  },
  {
    id: 'emoji',
    cat: 'jovenes',
    titulo: 'Generación Emoji',
    sub: '¿Por qué decimos lo que decimos?',
    foto: 'media/libros/generacion emoji.jpeg',
    color: '#d49b00',
    desc: 'Una mirada actual sobre cómo nos comunicamos, lo que expresamos hoy y cómo llevar el mensaje de Jesús a nuestra generación.',
  },
  {
    id: 'selfie',
    cat: 'jovenes',
    titulo: 'Generación Selfie',
    sub: '¿Qué ves cuando te ves?',
    foto: 'media/libros/generacion selfie.jpeg',
    color: '#d62828',
    desc: 'Identidad, imagen y autoestima a la luz de la Palabra: aprender a mirarse como Dios nos ve más allá de las pantallas.',
  },
  {
    id: 'adolescente',
    cat: 'jovenes',
    titulo: 'La gran aventura de ser adolescente',
    sub: 'Vivir esta etapa con propósito',
    foto: 'media/libros/la gran aventura.jpeg',
    color: '#e09f1f',
    desc: 'Herramientas claras y cercanas para acompañar y disfrutar la adolescencia tomando buenas decisiones desde temprano.',
  },
  {
    id: 'soltero',
    cat: 'jovenes',
    titulo: 'Soltero y sin apuro',
    sub: 'Pero me apuran los demás',
    foto: 'media/libros/soltero pero isn apuros.jpeg',
    color: '#3a867b',
    desc: 'Cómo vivir la soltería en paz, aprovechando el tiempo y sin ceder a la presión de los demás ni apurar las etapas de Dios.',
  },
  {
    id: 'novios',
    cat: 'familia',
    titulo: '¿Somos novios?',
    sub: 'Cualquier semejanza con la realidad es pura coincidencia',
    foto: 'media/libros/somos novios.jpeg',
    color: '#529992',
    desc: 'Consejos honestos y prácticos sobre el noviazgo, la amistad, los límites y cómo construir relaciones sanas con dirección de Dios.',
  },
  {
    id: 'pantalones',
    cat: 'familia',
    titulo: '¿Dónde están mis pantalones?',
    sub: 'Cosas de hombres',
    foto: 'media/libros/donde estan mis pantalones.jpeg',
    color: '#3c3775',
    desc: 'Un libro directo para hombres sobre el carácter, la responsabilidad, el hogar y el rol que Dios les confió.',
  },
  {
    id: 'mujer',
    cat: 'familia',
    titulo: 'Lo que aprendí de una mujer',
    sub: 'Lecciones de valor, fe y carácter',
    foto: 'media/libros/loq ue aprendi de una mujer.jpeg',
    color: '#43328a',
    desc: 'Reflexiones profundas sobre la fortaleza, la sensibilidad y las enseñanzas que dejan las mujeres de fe.',
  },
];

export const plata = (n) => '$' + Math.round(n).toLocaleString('es-AR');

export const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export function zonaDe(prov) {
  const p = PROVINCIAS.find((x) => x[0] === prov);
  return p ? p[1] : null;
}

export function cotizarEnvio({ tipo, provincia, libros }) {
  if (tipo === 'retiro') return 0;
  const z = ENVIO.zonas[zonaDe(provincia)];
  if (!z || !libros) return null;
  return z[tipo] + Math.max(0, libros - 1) * ENVIO.extra;
}

