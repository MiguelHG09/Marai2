import { supabase } from '../supabase';
import { getBackendUrl } from './apiClient';

export const vibrancyService = {
  async fetchLatestVibrancy(userId: string) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) {
        console.warn('fetchLatestVibrancy: No auth token found');
        return { data: null };
      }

      console.log(`fetchLatestVibrancy: Calling backend for ${userId}...`);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 seconds timeout

      const response = await fetch(`${getBackendUrl()}/api/v1/vibrancy/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.warn(`fetchLatestVibrancy: Backend returned ${response.status}`);
        return { data: null };
      }

      const data = await response.json();
      console.log('fetchLatestVibrancy: Backend data received:', data);


      if (data && typeof data.vibrancy_score === 'number') {
        data.vibrancy_score = Math.round(data.vibrancy_score);
      }

      return { data };
    } catch (error) {
      console.warn('Backend unavailable (fetchLatestVibrancy):', error);
      return { data: null };
    }
  },

  async insertVibrancyLog(userId: string, vibrancyScore: number) {
    return supabase.schema('ai').from('ai_vibrancy_logs')
      .insert({
        user_id: userId,
        vibrancy_score: vibrancyScore,

      });
  },

  async fetchVibrancyHistory(userId: string, fromDate: string) {
    return supabase.schema('ai').from('ai_vibrancy_logs')
      .select('vibrancy_score, context_factors, calculated_at')
      .eq('user_id', userId)
      .gte('calculated_at', fromDate)
      .order('calculated_at', { ascending: true });
  },

  async fetchPredictiveInsights(userId: string) {
    const today = new Date().toISOString().split('T')[0];
    return supabase.schema('ai').from('ai_predictive_insights')
      .select('*')
      .eq('user_id', userId)
      .eq('is_mitigated', false)
      .gte('target_date', today)
      .order('target_date', { ascending: true });
  },

  getEstadoFromScore(score: number): 'optimo' | 'alerta' | 'estres' | 'critico' {
    if (score >= 75) return 'optimo';
    if (score >= 50) return 'alerta';
    if (score >= 25) return 'estres';
    return 'critico';
  },
};
