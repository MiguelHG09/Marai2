export type MetricVariant = 'amber' | 'teal' | 'purple';

export interface Metric {
  title: string;
  value: string | number;
  change: string;
  isPositive: boolean;
  variant: MetricVariant;
}

export interface DayClick {
  day: string;
  clicks: number;
}

export type ServiceCategory = 'Ejercicio' | 'Mindfulness' | 'Nutrición';

export interface Service {
  id: number;
  servicio: string;
  categoria: ServiceCategory;
  impresiones: number;
  clics: number;
  conversiones: number;
}

export interface MetricsData {
  impressions: Metric;
  ctr: Metric;
  conversions: Metric;
  cpa: Metric;
}

export interface ServiceConversion {
  id: number;
  label: string;
  value: number;
  colorKey: 'primaryDark' | 'plusDark' | 'partner';
}

// ---------- Catálogo ----------

export type ServiceStatus = 'activo' | 'pausado' | 'borrador';

export interface CatalogService {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: ServiceCategory;
  estado: ServiceStatus;
  duracionMin: number | null;
  precio: string;
  url: string | null;
}

// ---------- Campañas ----------

export type CampaignStatus = 'activa' | 'por-vencer' | 'finalizada';

export interface ActiveCampaign {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: ServiceCategory;
  estado: CampaignStatus;
  servicio: string;
  tipoPromocion: string;
  valorPromocion: number;
  tags: string[];
  cuponesReclamados: number;
  cuponesTotales: number;
  fechaInicio: string;
  fechaFin: string;
}

export interface CampaignMetrics {
  activeCampaigns: Metric;
  totalReach: Metric;
  couponsRedeemed: Metric;
}

export interface CampaignHistoryItem {
  id: number;
  nombre: string;
  categoria: ServiceCategory;
  periodo: string;
  cuponesUsados: number;
  cuponesTotales: number;
  conversiones: number;
  estado: 'Finalizada';
}

// ---------- Mi Plan ----------

export interface PlanFeature {
  label: string;
  included: boolean;
}

export interface PlanOption {
  id: 'freemium' | 'premium';
  name: string;
  price: string;
  priceNote?: string;
  features: PlanFeature[];
  isCurrent: boolean;
}

export interface PaymentRecord {
  id: number;
  fecha: string;
  concepto: string;
  monto: string;
  estado: 'Pagado';
}
