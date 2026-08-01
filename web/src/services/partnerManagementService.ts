import { supabase } from '../supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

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

async function getAccessToken(): Promise<string> {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw new Error(`No se pudo obtener la sesión: ${error.message}`);
  }

  if (!session?.access_token) {
    throw new Error('No existe una sesión activa.');
  }

  return session.access_token;
}

async function readError(
  response: Response,
  fallbackMessage: string
): Promise<string> {
  try {
    const body = await response.json();

    if (typeof body?.detail === 'string') {
      return body.detail;
    }
  } catch {
  }

  return fallbackMessage;
}

export const partnerManagementService = {
  async getPendingPartners(): Promise<PendingPartner[]> {
    const token = await getAccessToken();

    const response = await fetch(
      `${API_URL}/api/v1/admin/partners/pending`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        await readError(
          response,
          'No fue posible cargar las solicitudes pendientes.'
        )
      );
    }

    const result =
      (await response.json()) as PendingPartnersResponse;

    return result.partners;
  },

  async approvePartner(
    partnerId: string
  ): Promise<PartnerActionResponse> {
    const token = await getAccessToken();

    const response = await fetch(
      `${API_URL}/api/v1/admin/partners/${partnerId}/approve`,
      {
        method: 'PATCH',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        await readError(
          response,
          'No fue posible aprobar al partner.'
        )
      );
    }

    return (await response.json()) as PartnerActionResponse;
  },

  async rejectPartner(
    partnerId: string,
    reason: string
  ): Promise<RejectPartnerResponse> {
    const cleanReason = reason.trim();

    if (cleanReason.length < 3) {
      throw new Error(
        'La razón debe contener al menos 3 caracteres.'
      );
    }

    const token = await getAccessToken();

    const response = await fetch(
      `${API_URL}/api/v1/admin/partners/${partnerId}/reject`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reason: cleanReason,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(
        await readError(
          response,
          'No fue posible rechazar al partner.'
        )
      );
    }

    return (await response.json()) as RejectPartnerResponse;
  },
};