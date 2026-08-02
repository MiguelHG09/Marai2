import { supabase } from '../supabase';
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

async function getCurrentPartnerId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new Error('Debes iniciar sesión para gestionar tu catálogo.');
  }
  return data.user.id;
}

function parseBasePrice(precio: string): number {
  const match = precio.replace(',', '.').match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

function toPayload(form: ServiceFormData) {
  const price = parseBasePrice(form.precio);
  return {
    name: form.nombre,
    description: form.descripcion || null,
    base_price: price, // columna NOT NULL de la tabla — se mantiene sincronizada con specific_attributes.price
    discount_description: form.precio || null,
    specific_attributes: {
      category: form.categoria,
      duration_mins: form.duracion ? Number(form.duracion) : null,
      url: form.url || null,
      price
    }
  };
}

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

export const partnerCatalogService = {
  async listServices(): Promise<PartnerServiceRow[]> {
    const partnerId = await getCurrentPartnerId();

    const { data, error } = await supabase
      .schema('partners')
      .from('partner_services')
      .select('*')
      .eq('partner_id', partnerId)
      .order('created_at', { ascending: false });

    if (error) throw new Error('No se pudo cargar el catálogo de servicios.');
    return data ?? [];
  },

  async createService(form: ServiceFormData): Promise<PartnerServiceRow> {
    const partnerId = await getCurrentPartnerId();

    const { data, error } = await supabase
      .schema('partners')
      .from('partner_services')
      .insert({ ...toPayload(form), partner_id: partnerId, is_active: form.publicarInmediatamente })
      .select()
      .single();

    if (error) throw new Error('No se pudo guardar el servicio.');
    return data;
  },

  async updateService(id: number, form: ServiceFormData): Promise<PartnerServiceRow> {
    const partnerId = await getCurrentPartnerId();

    const { data, error } = await supabase
      .schema('partners')
      .from('partner_services')
      .update(toPayload(form))
      .eq('id', id)
      .eq('partner_id', partnerId)
      .select()
      .single();

    if (error) throw new Error('No se pudo actualizar el servicio.');
    return data;
  },

  async setActive(id: number, isActive: boolean): Promise<void> {
    const partnerId = await getCurrentPartnerId();

    const { error } = await supabase
      .schema('partners')
      .from('partner_services')
      .update({ is_active: isActive })
      .eq('id', id)
      .eq('partner_id', partnerId);

    if (error) throw new Error('No se pudo actualizar el estado del servicio.');
  }
};
