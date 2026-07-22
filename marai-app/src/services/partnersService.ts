import { supabase } from '../supabase';

export const partnersService = {
  async fetchPartners() {
    // Currently supabase doesn't easily support cross schema joins out of the box in PostgREST unless setup.
    // For now we fetch profiles and if needed, services.
    return supabase.schema('partners').from('partner_profiles')
      .select('*')
      .eq('approval_status', 'approved');
  },

  async searchPartners(query: string, category?: string) {
    let q = supabase.schema('partners').from('partner_profiles')
      .select('*')
      .eq('approval_status', 'approved')
      .ilike('commercial_name', `%${query}%`);
    if (category) {
      q = q.eq('business_category', category);
    }
    return q;
  },

  async fetchCategories() {
    return supabase.schema('partners').from('partner_profiles')
      .select('business_category')
      .eq('approval_status', 'approved');
  },
};
