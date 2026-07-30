import { supabase } from '../supabase';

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
};
