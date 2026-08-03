import { apiClient } from './apiClient';
import type { Metric, Service, ServiceConversion } from '../types/dashboard.types';

const CONVERSION_COLOR_KEYS: ServiceConversion['colorKey'][] = ['primaryDark', 'plusDark', 'partner'];

interface MetricasResponse {
  conversions: Metric;
  servicios: Service[];
  conversionsByService: Array<{ id: number; label: string; value: number }>;
  status: string;
}

export interface DashboardMetrics {
  conversions: Metric;
  servicios: Service[];
  conversionsByService: ServiceConversion[];
}

// Servicio HTTP para la página de Métricas del portal de partner.
export const dashboardMetricsService = {
  // Pide las métricas de conversión del partner autenticado y asigna un color a cada serie del gráfico.
  async getMetrics(): Promise<DashboardMetrics> {
    const result = await apiClient.get<MetricasResponse>(
      '/api/v1/partner/metricas',
      'No se pudieron cargar las métricas del negocio.'
    );

    return {
      conversions: result.conversions,
      servicios: result.servicios,
      conversionsByService: result.conversionsByService.map((item, index) => ({
        ...item,
        colorKey: CONVERSION_COLOR_KEYS[index % CONVERSION_COLOR_KEYS.length]
      }))
    };
  }
};
