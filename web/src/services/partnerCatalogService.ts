import { apiClient } from './apiClient';
import type { CatalogService, ServiceCategory } from '../types/dashboard.types';

export interface ServiceFormData {
  nombre: string;
  descripcion: string;
  categoria: string;
  duracion: string;
  precio: string;
  url: string;
  publicarInmediatamente: boolean;
}

export interface PartnerServiceRow {
  id: number;
  partner_id: string;
  name: string;
  description: string | null;
  target_audience: string;
  base_price: number;
  discount_description: string | null;
  specific_attributes: { category?: string; duration_mins?: number; url?: string; price?: number } | null;
  is_active: boolean;
}

interface ServiciosListResponse {
  servicios: PartnerServiceRow[];
  status: string;
}

interface ServicioResponse {
  servicio: PartnerServiceRow;
  status: string;
}

// Extrae el valor numérico de un string de precio (ej. "L120.00") para guardarlo como base_price.
function parseBasePrice(precio: string): number {
  const match = precio.replace(',', '.').match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

// Convierte el formulario del modal al payload que espera el backend (name, base_price, specific_attributes, etc.).
function toPayload(form: ServiceFormData) {
  const price = parseBasePrice(form.precio);
  return {
    name: form.nombre,
    description: form.descripcion || null,
    base_price: price, // columna NOT NULL de la tabla sincronizar con specific_attributes.price
    discount_description: form.precio || null,
    specific_attributes: {
      category: form.categoria,
      duration_mins: form.duracion ? Number(form.duracion) : null,
      url: form.url || null,
      price
    },
    is_active: form.publicarInmediatamente
  };
}

// Mapea una fila de la API al shape que consume la tabla del catálogo (CatalogTable) en la UI.
export function toCatalogService(row: PartnerServiceRow): CatalogService {
  const attrs = row.specific_attributes ?? {};
  return {
    id: row.id,
    nombre: row.name,
    descripcion: row.description ?? '',
    categoria: (attrs.category as ServiceCategory) ?? 'Ejercicio',
    estado: row.is_active ? 'activo' : 'pausado',
    duracionMin: attrs.duration_mins ?? null,
    precio: row.discount_description ?? (row.base_price ? `L${row.base_price.toFixed(2)}` : '—'),
    url: attrs.url ?? null
  };
}

// Mapea una fila de la API a los valores iniciales del formulario del modal de edición.
export function toFormValues(row: PartnerServiceRow): ServiceFormData {
  const attrs = row.specific_attributes ?? {};
  return {
    nombre: row.name,
    descripcion: row.description ?? '',
    categoria: attrs.category ?? '',
    duracion: attrs.duration_mins ? String(attrs.duration_mins) : '30',
    precio: row.discount_description ?? (row.base_price ? String(row.base_price) : ''),
    url: attrs.url ?? '',
    publicarInmediatamente: row.is_active
  };
}

// CRUD del catálogo de servicios del partner (consume /api/v1/partner/servicios).
export const partnerCatalogService = {
  // Lista todos los servicios del partner autenticado.
  async listServices(): Promise<PartnerServiceRow[]> {
    const result = await apiClient.get<ServiciosListResponse>(
      '/api/v1/partner/servicios',
      'No se pudo cargar el catálogo de servicios.'
    );
    return result.servicios;
  },

  // Crea un nuevo servicio a partir del formulario del modal.
  async createService(form: ServiceFormData): Promise<PartnerServiceRow> {
    const result = await apiClient.post<ServicioResponse>(
      '/api/v1/partner/servicios',
      toPayload(form),
      'No se pudo guardar el servicio.'
    );
    return result.servicio;
  },

  // Actualiza un servicio existente por id.
  async updateService(id: number, form: ServiceFormData): Promise<PartnerServiceRow> {
    const result = await apiClient.put<ServicioResponse>(
      `/api/v1/partner/servicios/${id}`,
      toPayload(form),
      'No se pudo actualizar el servicio.'
    );
    return result.servicio;
  },

  // Activa o pausa un servicio (toggle rápido desde la tabla del catálogo).
  async setActive(id: number, isActive: boolean): Promise<void> {
    await apiClient.patch(
      `/api/v1/partner/servicios/${id}/estado`,
      { is_active: isActive },
      'No se pudo actualizar el estado del servicio.'
    );
  }
};
