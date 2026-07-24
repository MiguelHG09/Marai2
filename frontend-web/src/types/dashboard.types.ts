export type MetricVariant = 'amber' | 'teal';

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

export type ServiceCategory = 'Ejercicio' | 'Mindfulness';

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
