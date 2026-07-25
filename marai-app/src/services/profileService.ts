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

  async updateSensibilidad(userId: string, enfermedades: string[], discapacidades: string[], medicamentos: string[]) {
    // 1. Enfermedades
    await supabase.schema('security.users').from('user_diseases').delete().eq('user_id', userId);
    if (enfermedades.length > 0) {
      const { data: diseaseList } = await supabase.schema('master_data').from('master_diseases').select('id, name').in('name', enfermedades);
      if (diseaseList && diseaseList.length > 0) {
        const inserts = diseaseList.map(d => ({ user_id: userId, disease_id: d.id }));
        await supabase.schema('security.users').from('user_diseases').insert(inserts);
      }
    }

    // 2. Discapacidades
    await supabase.schema('security.users').from('user_disabilities').delete().eq('user_id', userId);
    if (discapacidades.length > 0) {
      const { data: discList } = await supabase.schema('master_data').from('master_disabilities').select('id, name').in('name', discapacidades);
      if (discList && discList.length > 0) {
        const inserts = discList.map(d => ({ user_id: userId, disability_id: d.id }));
        await supabase.schema('security.users').from('user_disabilities').insert(inserts);
      }
    }

    // 3. Medicamentos
    await supabase.schema('security.users').from('user_medications').delete().eq('user_id', userId);
    if (medicamentos.length > 0) {
      const { data: medList } = await supabase.schema('master_data').from('master_medications').select('id, name').in('name', medicamentos);
      if (medList && medList.length > 0) {
        const inserts = medList.map(d => ({ user_id: userId, medication_id: d.id }));
        await supabase.schema('security.users').from('user_medications').insert(inserts);
      }
    }
    
    // Simulate re-calculating base sensitivity score (En la vida real esto lo haría un trigger o cloud function)
    const newScore = 1 + (enfermedades.length * 0.1) + (discapacidades.length * 0.2) + (medicamentos.length * 0.05);
    await this.updateProfile(userId, { base_sensitivity_score: parseFloat(newScore.toFixed(2)) });
  },
};
