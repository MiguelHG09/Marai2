import { supabase } from '../supabase';

export interface UserProfile {
  user_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  region?: string;
  base_sensitivity_score: number;
}

export interface HabitsSurvey {
  nutrition_score: number;
  exercise_score: number;
  work_environment_score: number;
  academic_environment_score?: number;
  primary_stressor: string;
}

export const profileService = {
  async fetchProfile(userId: string) {
    return supabase.schema('security.users').from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
  },

  async updateProfile(userId: string, data: Partial<UserProfile>) {
    return supabase.schema('security.users').from('user_profiles')
      .update(data)
      .eq('user_id', userId);
  },

  async fetchUserMedications(userId: string) {
    // Since cross-schema joins are tricky, we fetch user meds and then populate details if needed.
    // For now we just select from user_medications
    return supabase.schema('security.users').from('user_medications')
      .select('*')
      .eq('user_id', userId);
  },

  async saveHabitsSurvey(userId: string, data: HabitsSurvey) {
    return supabase.schema('security.users').from('user_habits_surveys')
      .upsert({ user_id: userId, ...data });
  },
};
