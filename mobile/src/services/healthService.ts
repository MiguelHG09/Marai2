import { supabase } from '../supabase';
import { getBackendUrl } from './apiClient';

export const healthService = {
  async logMoodEntry(userId: string, moodScore: number) {
    return supabase.schema('health').from('mood_tracking_logs')
      .insert({ user_id: userId, mood_score: moodScore });
  },

  async fetchMoodHistory(userId: string, fromDate: string) {
    return supabase.schema('health').from('mood_tracking_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('recorded_at', fromDate)
      .order('recorded_at', { ascending: false });
  },

  async fetchHealthMetrics(userId: string, metricType: string, fromDate: string) {
    return supabase.schema('health').from('health_metrics_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('metric_type', metricType)
      .gte('recorded_at', fromDate)
      .order('recorded_at', { ascending: false });
  },

  async fetchVibrancyLogs(userId: string, fromDate: string) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) return { data: null };

      const response = await fetch(`${getBackendUrl()}/api/v1/vibrancy/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) return { data: null };
      
      const data = await response.json();
      return { data: [data] }; // Envolvemos en array para compatibilidad con la UI actual
    } catch (e) {
      console.error("fetchVibrancyLogs ERROR:", e);
      return { data: null, error: e };
    }
  },
};
