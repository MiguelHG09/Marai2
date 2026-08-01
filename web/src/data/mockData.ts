import {
  MetricsData,
  DayClick,
  Service,
  ServiceConversion,
  CatalogService,
  ActiveCampaign,
  CampaignHistoryItem,
  CampaignMetrics,
  PlanOption,
  PaymentRecord
} from '../types/dashboard.types';

// ---------- Métricas (vista Dashboard) ----------

export const metricsData: MetricsData = {
  impressions: {
    title: 'Impresiones',
    value: 1243,
    change: '+12% vs semana anterior',
    isPositive: true,
    variant: 'amber'
  },
  ctr: {
    title: 'Clics CTR',
    value: '8.4%',
    change: '+2.1% vs semana anterior',
    isPositive: true,
    variant: 'amber'
  },
  conversions: {
    title: 'Conversiones',
    value: 23,
    change: '+5 nuevas esta semana',
    isPositive: true,
    variant: 'teal'
  },
  cpa: {
    title: 'CPA',
    value: '$2.17',
    change: '-$0.18 costo por acq.',
    isPositive: false,
    variant: 'teal'
  }
};

export const clicksByDay: DayClick[] = [
  { day: 'Lun', clicks: 120 },
  { day: 'Mar', clicks: 150 },
  { day: 'Mié', clicks: 180 },
  { day: 'Jue', clicks: 140 },
  { day: 'Vie', clicks: 200 },
  { day: 'Sáb', clicks: 170 },
  { day: 'Dom', clicks: 90 }
];

export const servicesData: Service[] = [
  { id: 1, servicio: 'Yoga Grupal — Mañana', categoria: 'Ejercicio', impresiones: 542, clics: 46, conversiones: 10 },
  { id: 2, servicio: 'Meditación Guiada 30min', categoria: 'Mindfulness', impresiones: 456, clics: 38, conversiones: 8 },
  { id: 3, servicio: 'Clase de Stretching', categoria: 'Ejercicio', impresiones: 245, clics: 21, conversiones: 5 }
];

// Debe coincidir con servicesData: mismo id, mismo total de conversiones.
export const conversionsByService: ServiceConversion[] = [
  { id: 1, label: 'Yoga Grupal', value: 10, colorKey: 'primaryDark' },
  { id: 2, label: 'Meditación', value: 8, colorKey: 'plusDark' },
  { id: 3, label: 'Stretching', value: 5, colorKey: 'partner' }
];

// ---------- Catálogo ----------

export const catalogServices: CatalogService[] = [
  {
    id: 1,
    nombre: 'Yoga Grupal — Mañana',
    descripcion: 'Clase grupal de yoga para todos los niveles',
    categoria: 'Ejercicio',
    estado: 'activo',
    duracionMin: 60,
    precio: 'L350.00',
    url: 'www.yogastudiocentral.hn'
  },
  {
    id: 2,
    nombre: 'Meditación Guiada 30min',
    descripcion: 'Sesión individual de meditación guiada',
    categoria: 'Mindfulness',
    estado: 'activo',
    duracionMin: 30,
    precio: 'L250.00',
    url: 'www.yogastudiocentral.hn'
  },
  {
    id: 3,
    nombre: 'Clase de Stretching',
    descripcion: 'Clase grupal de estiramiento y movilidad',
    categoria: 'Ejercicio',
    estado: 'pausado',
    duracionMin: 45,
    precio: 'L200.00',
    url: 'Av. Principal #123'
  },
  {
    id: 4,
    nombre: 'Consulta Nutricional',
    descripcion: 'Consulta individual con nutricionista certificado',
    categoria: 'Nutrición',
    estado: 'borrador',
    duracionMin: 45,
    precio: 'L400.00',
    url: null
  }
];

// ---------- Campañas ----------

export const activeCampaigns: ActiveCampaign[] = [
  {
    id: 1,
    nombre: 'Primera clase gratis',
    descripcion: 'Válido para usuarios nuevos en Yoga Grupal',
    categoria: 'Ejercicio',
    estado: 'activa',
    servicio: 'Yoga Grupal — Mañana',
    tipoPromocion: 'Gratis',
    valorPromocion: 0,
    tags: ['nuevos-usuarios', 'yoga'],
    cuponesReclamados: 20,
    cuponesTotales: 50,
    fechaInicio: '15 abr',
    fechaFin: '30 abr'
  },
  {
    id: 2,
    nombre: 'Sesión de prueba — Meditación',
    descripcion: '30 min gratis para usuarios con estrés alto detectado',
    categoria: 'Mindfulness',
    estado: 'activa',
    servicio: 'Meditación Guiada 30min',
    tipoPromocion: 'Gratis',
    valorPromocion: 0,
    tags: ['estres-alto', 'meditacion'],
    cuponesReclamados: 8,
    cuponesTotales: 30,
    fechaInicio: '10 abr',
    fechaFin: '25 abr'
  },
  {
    id: 3,
    nombre: 'Consulta nutricional — 15% off',
    descripcion: 'Para usuarios con índice de vibrancia menor a 50',
    categoria: 'Nutrición',
    estado: 'por-vencer',
    servicio: 'Consulta Nutricional',
    tipoPromocion: 'Descuento %',
    valorPromocion: 15,
    tags: ['vibrancia-baja', 'nutricion'],
    cuponesReclamados: 10,
    cuponesTotales: 20,
    fechaInicio: '1 abr',
    fechaFin: '20 abr'
  }
];

export const campaignHistory: CampaignHistoryItem[] = [
  {
    id: 1,
    nombre: 'Yoga Enero — Descuento 10%',
    categoria: 'Ejercicio',
    periodo: '1 ene — 31 ene',
    cuponesUsados: 50,
    cuponesTotales: 50,
    conversiones: 12,
    estado: 'Finalizada'
  },
  {
    id: 2,
    nombre: 'Meditación Diciembre',
    categoria: 'Mindfulness',
    periodo: '1 dic — 31 dic',
    cuponesUsados: 30,
    cuponesTotales: 30,
    conversiones: 8,
    estado: 'Finalizada'
  }
];

export const campaignMetrics: CampaignMetrics = {
  activeCampaigns: {
    title: 'Campañas activas',
    value: 3,
    change: '+1 nueva este mes',
    isPositive: true,
    variant: 'amber'
  },
  totalReach: {
    title: 'Alcance total',
    value: '2,847',
    change: '+18% vs mes anterior',
    isPositive: true,
    variant: 'teal'
  },
  couponsRedeemed: {
    title: 'Cupones reclamados',
    value: 38,
    change: '+12 este mes',
    isPositive: true,
    variant: 'purple'
  }
};

// ---------- Mi Plan ----------

export const planOptions: PlanOption[] = [
  {
    id: 'freemium',
    name: 'Freemium',
    price: 'L 0',
    priceNote: '/mes',
    isCurrent: false,
    features: [
      { label: 'Apareces en recomendaciones (prioridad normal)', included: true },
      { label: 'Hasta 5 servicios en catálogo', included: true },
      { label: 'Métricas básicas (impresiones y clics)', included: true },
      { label: 'Sin acceso a campañas segmentadas', included: false },
      { label: 'Comisión del 8% por conversión', included: false },
      { label: 'Soporte estándar', included: false }
    ]
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 'L 1,300',
    priceNote: '/mes',
    isCurrent: true,
    features: [
      { label: 'Prioridad ALTA en el algoritmo de recomendaciones', included: true },
      { label: 'Servicios ilimitados en catálogo', included: true },
      { label: 'Métricas avanzadas + exportar CSV', included: true },
      { label: 'Campañas segmentadas por Vibrancia', included: true },
      { label: 'Sin comisiones por conversión', included: true },
      { label: 'Soporte prioritario 24/7', included: true }
    ]
  }
];

export const paymentHistory: PaymentRecord[] = [
  { id: 1, fecha: '1 abr 2025', concepto: 'Marai Premium — Mensual', monto: 'L 1300.00', estado: 'Pagado' },
  { id: 2, fecha: '1 mar 2025', concepto: 'Marai Premium — Mensual', monto: 'L 1300.00', estado: 'Pagado' },
  { id: 3, fecha: '1 feb 2025', concepto: 'Marai Premium — Mensual', monto: 'L 1300.00', estado: 'Pagado' }
];
