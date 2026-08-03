import { apiClient } from './apiClient';

interface ValidarQrResponse {
  servicio: string;
  mensaje: string;
  status: string;
}

// Servicio HTTP usado por ScanQrPage (lado partner) para canjear el código QR/short code del cliente.
export const qrService = {
  // Envía el token/código escaneado al backend para validarlo y marcarlo como canjeado.
  async validateQrToken(qrToken: string): Promise<ValidarQrResponse> {
    return apiClient.post<ValidarQrResponse>(
      '/api/v1/qr/validar',
      { qr_token: qrToken },
      'No se pudo validar el código QR.'
    );
  }
};
