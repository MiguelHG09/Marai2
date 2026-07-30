import { supabase } from '../supabase';

export const partnersService = {
  async fetchPartners() {
    // Actualmente supabase no admite fácilmente las uniones entre esquemas de forma nativa en PostgREST a menos que se configure.
    // Por ahora obtenemos los perfiles y, si es necesario, los servicios.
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
