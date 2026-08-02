import { supabase } from '../supabase';

export const partnerServicesService = {
  async fetchServicesForPartner(partnerId: string) {
    return supabase
      .schema('partners')
      .from('partner_services')
      .select('*')
      .eq('partner_id', partnerId)
      .eq('is_active', true)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });
  },
};
