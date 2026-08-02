import { supabase } from '../supabase';

export const partnersService = {
  async fetchPartners() {
    const { data: profiles, error: profErr } = await supabase.schema('partners').from('partner_profiles')
      .select('*').eq('approval_status', 'approved');
    
    if (profErr || !profiles) return { data: null, error: profErr };

    const { data: offers, error: offErr } = await supabase.schema('partners').from('partner_services')
      .select('*').eq('is_active', true);
      
    if (offErr) return { data: null, error: offErr };

    const merged = profiles.map(p => {
      const pOffers = offers ? offers.filter((o: any) => o.partner_id === p.user_id) : [];
      return { ...p, offers: pOffers };
    });

    return { data: merged, error: null };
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
