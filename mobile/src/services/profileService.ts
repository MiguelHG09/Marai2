import { supabase } from '../supabase';

export interface UserProfile {
  user_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  region?: string | null;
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
    return supabase.schema('security.users').from('user_medications')
      .select('*')
      .eq('user_id', userId);
  },

  async fetchUserSensibilidadNombres(userId: string) {
    console.log('[DEBUG] Fetching user profiles for:', userId);
    // 1. Fetch user records
    const [diseases, disabilities, meds] = await Promise.all([
      supabase.schema('security.users').from('user_diseases').select('disease_id').eq('user_id', userId),
      supabase.schema('security.users').from('user_disabilities').select('disability_id').eq('user_id', userId),
      supabase.schema('security.users').from('user_medications').select('medication_id').eq('user_id', userId)
    ]);
    
    console.log('[DEBUG] Fetched diseases mapping:', diseases.data);
    console.log('[DEBUG] Fetched meds mapping:', meds.data);

    // 2. Fetch master records for those IDs
    const dIds = diseases.data?.map((d: any) => d.disease_id) || [];
    const discIds = disabilities.data?.map((d: any) => d.disability_id) || [];
    const medIds = meds.data?.map((d: any) => d.medication_id) || [];

    const [mDiseases, mDisabilities, mMeds] = await Promise.all([
      dIds.length > 0 ? supabase.schema('master_data').from('master_diseases').select('name').in('id', dIds) : { data: [] },
      discIds.length > 0 ? supabase.schema('master_data').from('master_disabilities').select('name').in('id', discIds) : { data: [] },
      medIds.length > 0 ? supabase.schema('master_data').from('master_medications').select('name').in('id', medIds) : { data: [] }
    ]);
    
    console.log('[DEBUG] Master diseases found:', mDiseases.data);
    console.log('[DEBUG] Master meds found:', mMeds.data);

    return {
      enfermedades: mDiseases.data?.map((d: any) => d.name) || [],
      discapacidades: mDisabilities.data?.map((d: any) => d.name) || [],
      medicamentos: mMeds.data?.map((d: any) => d.name) || []
    };
  },

  async saveHabitsSurvey(userId: string, data: HabitsSurvey) {
    return supabase.schema('security.users').from('user_habits_surveys')
      .upsert({ user_id: userId, ...data });
  },

  async updateSensibilidad(userId: string, enfermedades: string[], discapacidades: string[], medicamentos: string[]) {
    console.log('[DEBUG] updateSensibilidad Called with:', { userId, enfermedades, discapacidades, medicamentos });
    
    // 1. Enfermedades
    const { error: err1 } = await supabase.schema('security.users').from('user_diseases').delete().eq('user_id', userId);
    if (err1) { console.error('[DEBUG] err1 delete diseases', err1); throw err1; }
    
    if (enfermedades.length > 0) {
      console.log('[DEBUG] Querying master_diseases for:', enfermedades);
      const { data: diseaseList, error: err2 } = await supabase.schema('master_data').from('master_diseases').select('id, name').in('name', enfermedades);
      if (err2) { console.error('[DEBUG] err2 query master diseases', err2); throw err2; }
      console.log('[DEBUG] Found master_diseases:', diseaseList);
      
      if (diseaseList && diseaseList.length > 0) {
        const inserts = diseaseList.map(d => ({ user_id: userId, disease_id: d.id }));
        console.log('[DEBUG] Inserting user_diseases:', inserts);
        const { error: err3 } = await supabase.schema('security.users').from('user_diseases').insert(inserts);
        if (err3) { console.error('[DEBUG] err3 insert user_diseases', err3); throw err3; }
      } else {
         console.warn('[DEBUG] diseaseList empty! Check DB schema matching.');
      }
    }

    // 2. Discapacidades
    const { error: err4 } = await supabase.schema('security.users').from('user_disabilities').delete().eq('user_id', userId);
    if (err4) throw err4;
    
    if (discapacidades.length > 0) {
      const { data: discList, error: err5 } = await supabase.schema('master_data').from('master_disabilities').select('id, name').in('name', discapacidades);
      if (err5) throw err5;
      if (discList && discList.length > 0) {
        const inserts = discList.map(d => ({ user_id: userId, disability_id: d.id }));
        const { error: err6 } = await supabase.schema('security.users').from('user_disabilities').insert(inserts);
        if (err6) throw err6;
      }
    }

    // 3. Medicamentos
    const { error: err7 } = await supabase.schema('security.users').from('user_medications').delete().eq('user_id', userId);
    if (err7) { console.error('[DEBUG] err7 delete meds', err7); throw err7; }
    
    if (medicamentos.length > 0) {
      const { data: medList, error: err8 } = await supabase.schema('master_data').from('master_medications').select('id, name').in('name', medicamentos);
      if (err8) { console.error('[DEBUG] err8 fetch master meds', err8); throw err8; }
      console.log('[DEBUG] Found master meds:', medList);
      
      if (medList && medList.length > 0) {
        // Enviar medication_variety genérica por si la base de datos la llegase a requerir
        const inserts = medList.map(d => ({ user_id: userId, medication_id: d.id, medication_variety: 'Generico' }));
        const { error: err9 } = await supabase.schema('security.users').from('user_medications').insert(inserts);
        if (err9) { console.error('[DEBUG] err9 insert user meds', err9); throw err9; }
      }
    }
    
    // Simulate re-calculating base sensitivity score
    const newScore = 1 + (enfermedades.length * 0.1) + (discapacidades.length * 0.2) + (medicamentos.length * 0.05);
    const { error: err10 } = await this.updateProfile(userId, { base_sensitivity_score: parseFloat(newScore.toFixed(2)) });
    if (err10) { console.error('[DEBUG] err10 update score', err10); throw err10; }
  },
};
