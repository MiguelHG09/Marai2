export type MetricVariant = 'amber' | 'teal' | 'purple';

export interface Metric {
  title: string;
  value: string | number;
  change: string;
  isPositive: boolean;
  variant: MetricVariant;
}

export type ServiceCategory = 'Ejercicio' | 'Mindfulness' | 'Nutrición';

export interface Service {
  id: number;
  servicio: string;
  categoria: ServiceCategory;
  conversiones: number;
}

export interface MetricsData {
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
