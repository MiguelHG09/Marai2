import { supabase } from '../supabase';

export interface DashboardMetrics {
  totalUsers: number;
  totalB2CSubscriptions: number;
  totalPartners: number;
  totalB2BCompanies: number;
  qrsRedeemed: number;
  monthlyRevenue: number;
}

export const adminService = {
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    try {
      // 1. Usuarios activos (Usuarios Finales -> role_id = 1)
      const { count: totalUsers, error: err1 } = await supabase
        .schema('security')
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role_id', 1);

      if (err1) console.error('Error totalUsers:', err1);

      // 2. Suscripciones B2C (Usuarios finales con plan 'plus' o 'premium')
      const { count: totalB2C, error: err2 } = await supabase
        .schema('security')
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role_id', 1)
        .in('plan_type', ['plus', 'premium']);

      if (err2) console.error('Error totalB2C:', err2);

      // 3. Partners activos (role_id = 2)
      const { count: totalPartners, error: err3 } = await supabase
        .schema('security')
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role_id', 2);
        
      if (err3) console.error('Error totalPartners:', err3);

      // 4. Empresas B2B (role_id = 3)
      const { count: totalB2B, error: err4 } = await supabase
        .schema('security')
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role_id', 3);

      if (err4) console.error('Error totalB2B:', err4);

      return {
        totalUsers: totalUsers || 0,
        totalB2CSubscriptions: totalB2C || 0,
        totalPartners: totalPartners || 0,
        totalB2BCompanies: totalB2B || 0,
        qrsRedeemed: 0, // Placeholder, requires rewards/partner tracking tables
        monthlyRevenue: 0, // Placeholder
      };
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
      return {
        totalUsers: 0,
        totalB2CSubscriptions: 0,
        totalPartners: 0,
        totalB2BCompanies: 0,
        qrsRedeemed: 0,
        monthlyRevenue: 0,
      };
    }
  },

  async getTopPartners(): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .schema('partners')
        .from('partner_profiles')
        .select('*')
        .limit(5);
        
      if (error) {
        console.error('Error fetching top partners:', error);
        return [];
      }
      
      return data || [];
    } catch (error) {
      console.error('Error fetching top partners:', error);
      return [];
    }
  }
};
