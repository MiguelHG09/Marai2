import { apiClient } from './apiClient';

export interface GenerarQrResponse {
  claim_id: string;
  qr_token: string;
  short_code: string;
  expires_at: string;
  status: string;
}

// Servicio HTTP del lado móvil: solo genera el código QR/short_code, no lo valida (eso lo hace el partner en la web).
export const qrService = {
  // Pide al backend un nuevo "claim" de QR para el servicio elegido por el usuario final.
  async generarQr(partnerServiceId: number): Promise<GenerarQrResponse> {
    return apiClient.post<GenerarQrResponse>(
      '/api/v1/qr/generar',
      { partner_service_id: partnerServiceId },
      'No se pudo generar el código QR.'
    );
  },
};
