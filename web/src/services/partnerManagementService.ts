import { apiClient } from './apiClient';

export interface PendingPartner {
  user_id: string;
  commercial_name: string;
  business_category: string;
  logo_url: string | null;
  partner_tier: string;
  approval_status: 'pending';
  created_at: string;
  updated_at: string | null;
}

interface PendingPartnersResponse {
  partners: PendingPartner[];
  total: number;
  status: string;
}

interface PartnerActionResponse {
  message: string;
  partner: PendingPartner;
  status: string;
}

interface RejectPartnerResponse extends PartnerActionResponse {
  audit_log: Record<string, unknown>;
}

export const partnerManagementService = {
  async getPendingPartners(): Promise<PendingPartner[]> {
    const result = await apiClient.get<PendingPartnersResponse>(
      '/api/v1/admin/partners/pending',
      'No fue posible cargar las solicitudes pendientes.'
    );

    return result.partners;
  },

  async approvePartner(partnerId: string): Promise<PartnerActionResponse> {
    return apiClient.patch<PartnerActionResponse>(
      `/api/v1/admin/partners/${partnerId}/approve`,
      undefined,
      'No fue posible aprobar al partner.'
    );
  },

  async rejectPartner(partnerId: string, reason: string): Promise<RejectPartnerResponse> {
    const cleanReason = reason.trim();

    if (cleanReason.length < 3) {
      throw new Error('La razón debe contener al menos 3 caracteres.');
    }

    return apiClient.post<RejectPartnerResponse>(
      `/api/v1/admin/partners/${partnerId}/reject`,
      { reason: cleanReason },
      'No fue posible rechazar al partner.'
    );
  },
};
