export interface BlogArticle {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categoryColor: string;
  readTime: number;
  publishedAt: string;
  author: string;
  authorRole: string;
  authorAvatar: string;
  coverImage: string;
  featured: boolean;
  tags: string[];
  content: BlogSection[];
}

export interface BlogSection {
  type: 'paragraph' | 'h2' | 'h3' | 'list' | 'quote' | 'highlight';
  text?: string;
  items?: string[];
}

export const blogArticles: BlogArticle[] = [
  {
    id: 1,
    slug: 'como-reducir-no-shows-restaurante-whatsapp',
    title: 'Cómo reducir los no-shows en tu restaurante un 75 % con WhatsApp automatizado',
    excerpt:
      'Cada mesa vacía de última hora erosiona directamente el EBITDA del servicio. Así funciona la reconfirmación automática 3 horas antes de la comida o cena.',
    category: 'Sala y Reservas',
    categoryColor: 'bg-emerald-100 text-emerald-700',
    readTime: 6,
    publishedAt: '2026-04-08',
    author: 'Equipo GastroNova',
    authorRole: 'Dirección de Producto en GastroNova',
    authorAvatar: '/icons/icon-192x192.png',
    coverImage: '/icons/icon-512x512.png',
    featured: true,
    tags: ['WhatsApp', 'Sala', 'Anti No-Show', 'Hostelería'],
    content: [
      {
        type: 'paragraph',
        text: 'En hostelería, un 12 % o 18 % de mesas que no se presentan en fin de semana puede convertir un servicio lleno sobre el papel en una jornada con pérdidas operativas.',
      },
      {
        type: 'h2',
        text: 'Por qué el comensal no avisa cuando cancela',
      },
      {
        type: 'paragraph',
        text: 'Llamar por teléfono en pleno horario de preparación suele resultar incómodo para el cliente y colapsa al maître. Con un mensaje oficial de WhatsApp con botones de Confirmar o Cancelar, el comensal libera la mesa en 3 segundos.',
      },
      {
        type: 'highlight',
        text: 'La reconfirmación automática 3 horas antes del turno permite reasignar mesas liberadas antes de abrir puertas.',
      },
      {
        type: 'list',
        items: [
          'Asignación inteligente de mesas por zona y capacidad',
          'Reconfirmación automática 3h antes sin intervención manual',
          'Historial de comensales, alérgenos y preferencias de sala',
        ],
      },
    ],
  },
  {
    id: 2,
    slug: 'lectura-albaranes-ia-y-reconciliacion-facturas',
    title: 'Albaranes con IA y cuadre matemático: deja de perder dinero con subidas de proveedor',
    excerpt:
      'Digitaliza fotos o PDFs de albaranes de pescadería, carne o bebidas en segundos, detecta subidas ocultas de precio por kilo y exporta el paquete fiscal a tu gestoría.',
    category: 'Compras e IA',
    categoryColor: 'bg-blue-100 text-blue-700',
    readTime: 7,
    publishedAt: '2026-03-22',
    author: 'Equipo GastroNova',
    authorRole: 'Arquitectura Financiera GastroNova',
    authorAvatar: '/icons/icon-192x192.png',
    coverImage: '/icons/icon-512x512.png',
    featured: false,
    tags: ['Albaranes IA', 'Escandallos', 'Proveedores', 'Modelo 303'],
    content: [
      {
        type: 'paragraph',
        text: 'Revisar decenas de albaranes semanales a mano provoca errores de IVA, discrepancias entre pedido y entrega, y subidas silenciosas de materia prima que nadie detecta hasta el cierre trimestral.',
      },
      {
        type: 'h2',
        text: 'Reconciliación matemática automática',
      },
      {
        type: 'paragraph',
        text: 'GastroNova extrae proveedor, fecha, número de documento, líneas con código, base imponible y desglose de IVA al 4 %, 10 % y 21 %, validando matemáticamente que la suma cuadre al céntimo.',
      },
      {
        type: 'list',
        items: [
          'Comparador automático de precios históricos por ingrediente y proveedor',
          'Detección de alertas de sobreprecio respecto al último albarán',
          'Exportación a Excel contable y ZIP con documentos originales para gestoría',
        ],
      },
    ],
  },
  {
    id: 3,
    slug: 'cierre-de-caja-propinas-y-pg-en-tiempo-real',
    title: 'Del cierre de caja diario al P&G real del restaurante sin hojas de cálculo',
    excerpt:
      'Conecta ventas de TPV, conteo de efectivo por billetes y monedas, reparto de propinas y compras de albaranes en una única cuenta de resultados.',
    category: 'Control Financiero',
    categoryColor: 'bg-amber-100 text-amber-800',
    readTime: 5,
    publishedAt: '2026-03-10',
    author: 'Equipo GastroNova',
    authorRole: 'Operaciones Hostelería GastroNova',
    authorAvatar: '/icons/icon-192x192.png',
    coverImage: '/icons/icon-512x512.png',
    featured: false,
    tags: ['Caja', 'Propinas', 'EBITDA', 'P&G'],
    content: [
      {
        type: 'paragraph',
        text: 'Separar el arqueo físico de efectivo de las compras diarias impide saber si un restaurante está ganando dinero cada semana.',
      },
      {
        type: 'h2',
        text: 'KPIs clave que todo gerente debe vigilar cada lunes',
      },
      {
        type: 'list',
        items: [
          'Food Cost real calculado desde albaranes conciliados frente a ventas netas',
          'Descuadre de caja diario controlado por turno y responsable con PIN',
          'Peso de personal y gastos generales sobre facturación mensual',
        ],
      },
    ],
  },
  {
    id: 4,
    slug: 'escandallos-dinamicos-y-control-horario-tablet',
    title: 'Escandallos dinámicos y fichaje rápido con PIN en cocina y sala',
    excerpt:
      'Actualiza automáticamente el coste de cada plato cuando cambia el precio de un ingrediente en un albarán y agiliza los fichajes desde tablet compartida.',
    category: 'Cocina y Equipo',
    categoryColor: 'bg-purple-100 text-purple-700',
    readTime: 5,
    publishedAt: '2026-02-24',
    author: 'Equipo GastroNova',
    authorRole: 'Producto GastroNova',
    authorAvatar: '/icons/icon-192x192.png',
    coverImage: '/icons/icon-512x512.png',
    featured: false,
    tags: ['Escandallos', 'Mermas', 'PIN', 'Fichajes'],
    content: [
      {
        type: 'paragraph',
        text: 'En cocina y barra no hay tiempo para contraseñas largas: cada tablet de local mantiene la sesión autenticada del restaurante y permite cambiar de operario en 2 segundos mediante PIN individual de 4 dígitos.',
      },
      {
        type: 'highlight',
        text: 'Cada rol accede únicamente a sus módulos asignados mientras el propietario conserva control completo multi-local.',
      },
    ],
  },
];
