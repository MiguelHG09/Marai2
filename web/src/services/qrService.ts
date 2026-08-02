import { apiClient } from './apiClient';

interface ValidarQrResponse {
  servicio: string;
  mensaje: string;
  status: string;
}

export const qrService = {
  async validateQrToken(qrToken: string): Promise<ValidarQrResponse> {
    return apiClient.post<ValidarQrResponse>(
      '/api/v1/qr/validar',
      { qr_token: qrToken },
      'No se pudo validar el código QR.'
    );
  }
};
