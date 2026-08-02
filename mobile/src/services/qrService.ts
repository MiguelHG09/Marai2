import { apiClient } from './apiClient';

export interface GenerarQrResponse {
  claim_id: string;
  qr_token: string;
  short_code: string;
  expires_at: string;
  status: string;
}

export const qrService = {
  async generarQr(partnerServiceId: number): Promise<GenerarQrResponse> {
    return apiClient.post<GenerarQrResponse>(
      '/api/v1/qr/generar',
      { partner_service_id: partnerServiceId },
      'No se pudo generar el código QR.'
    );
  },
};
