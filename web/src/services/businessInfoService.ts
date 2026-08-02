import { apiClient } from './apiClient';

export interface BusinessInfo {
  commercial_name: string;
  business_category: string;
  direccion: string | null;
  partner_tier: string;
  approval_status: string;
  created_at: string | null;
}

export interface BusinessInfoUpdate {
  commercial_name?: string;
  business_category?: string;
  direccion?: string;
}

type BusinessInfoResponse = BusinessInfo & { status: string };

export const businessInfoService = {
  async getBusinessInfo(): Promise<BusinessInfo> {
    return apiClient.get<BusinessInfoResponse>(
      '/api/v1/partner/negocio',
      'No se pudo cargar la información del negocio.'
    );
  },

  async updateBusinessInfo(payload: BusinessInfoUpdate): Promise<BusinessInfo> {
    return apiClient.put<BusinessInfoResponse>(
      '/api/v1/partner/negocio',
      payload,
      'No se pudo actualizar la información del negocio.'
    );
  }
};
