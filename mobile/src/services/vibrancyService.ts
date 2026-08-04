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
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 seconds timeout

      // La ruta correcta del backend es /api/v1/predict/amai/{user_id} y es un POST
      const response = await fetch(`${getBackendUrl()}/api/v1/predict/amai/${userId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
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

      // El backend devuelve 'vibrancy_index', pero el frontend móvil usa 'vibrancy_score'
      if (data && typeof data.vibrancy_index === 'number') {
        data.vibrancy_score = Math.round(data.vibrancy_index);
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
      .order('calculated_at', { ascending: false });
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
