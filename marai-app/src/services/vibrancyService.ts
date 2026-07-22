import { supabase } from '../supabase';

export const vibrancyService = {
  async fetchLatestVibrancy(userId: string) {
    return supabase.schema('ai').from('ai_vibrancy_logs')
      .select('*')
      .eq('user_id', userId)
      .order('calculated_at', { ascending: false })
      .limit(1)
      .single();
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
