import { supabase } from '../supabase';

export interface TopPartner {
  partner_id: string;
  name: string;
  category: string;
  qrs: number;
  commission: number;
}

export interface DashboardMetrics {
  cards: {
    total_users: number;
    total_partners: number;
    qrs_scanned: number;
    active_services: number;
    monthly_revenue: number;
  };
  charts: {
    distribution: {
      users: number;
      partners: number;
      admins: number;
      total: number;
    };
    activity: {
      users: number[];
      qrs: number[];
    };
  };
  pending_requests: {
    new_partners: number;
    inactive_users: number;
    inactive_services: number;
    inactive_partners: number;
    new_users_today: number;
  };
  top_partners: TopPartner[];
}

export const adminService = {
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No hay sesión activa.');

      const response = await fetch('http://localhost:8001/api/v1/admin/dashboard/summary', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Error fetching dashboard summary');
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
      // Fallback empty data structure
      return {
        cards: { total_users: 0, total_partners: 0, qrs_scanned: 0, active_services: 0, monthly_revenue: 0 },
        charts: {
          distribution: { users: 0, partners: 0, admins: 0, total: 0 },
          activity: { users: [0,0,0,0,0,0,0], qrs: [0,0,0,0,0,0,0] }
        },
        pending_requests: { new_partners: 0, inactive_users: 0, inactive_services: 0, inactive_partners: 0, new_users_today: 0 },
        top_partners: []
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
