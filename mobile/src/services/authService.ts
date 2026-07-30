import { supabase } from '../supabase';

export const authService = {
  async signUp({ email, password, firstName, lastName, dateOfBirth, gender, region, enfermedades, discapacidades, medicamentos, habitos }: {
    email: string;
    password?: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: string;
    region?: string;
    enfermedades: string[];
    discapacidades: string[];
    medicamentos: string[];
    habitos: {
      alimentacion: number;
      actividadFisica: number;
      entornoLaboral: number;
      academico: number;
      estres: number;
    };
  }) {
    // 1. Crear el usuario en supabase.auth
    const { data: authData, error: authError } = password 
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithOtp({ email });

    if (authError) {
      if (authError.message.includes('User already registered') || authError.message.includes('already exists')) {
        throw new Error('Este correo electrónico ya está registrado. Por favor, inicia sesión.');
      }
      throw authError;
    }
    if (!authData.user) throw new Error("No se pudo crear el usuario");

    const userId = authData.user.id;

    // 2. Crear el registro en security.users
    const { error: userError } = await supabase.schema('security').from('users').insert({
      id: userId,
      role_id: 1, // Usuario Final
      email: email,
      plan_type: 'regular',
      terms_accepted_at: new Date().toISOString()
    });

    if (userError) {
      // 23505 es el código de PostgreSQL para violación de restricción única (ej. email duplicado)
      if (userError.code === '23505') {
        throw new Error('Este correo electrónico ya se encuentra registrado en nuestra base de datos. Si ya tienes cuenta, por favor inicia sesión.');
      }
      throw userError;
    }

    // 3. Crear el perfil en security.users.user_profiles
    const { error: profileError } = await supabase.schema('security.users').from('user_profiles').insert({
      user_id: userId,
      first_name: firstName,
      last_name: lastName,
      date_of_birth: dateOfBirth,
      gender: gender,
      region: region || null,
      base_sensitivity_score: 0
    });

    if (profileError) throw profileError;

    // 4. Mapear e insertar enfermedades
    if (enfermedades.length > 0) {
      console.log('[DEBUG-AUTH] Querying master_diseases for:', enfermedades);
      const { data: diseaseList, error: errD } = await supabase.schema('master_data').from('master_diseases').select('id, name').in('name', enfermedades);
      if (errD) { console.error('[DEBUG-AUTH] error master_diseases:', errD); throw errD; }
      
      if (diseaseList && diseaseList.length > 0) {
        const inserts = diseaseList.map(d => ({ user_id: userId, disease_id: d.id }));
        const { error: errInsertD } = await supabase.schema('security.users').from('user_diseases').insert(inserts);
        if (errInsertD) { console.error('[DEBUG-AUTH] error insert user_diseases:', errInsertD); throw errInsertD; }
      }
    }

    // 5. Mapear e insertar discapacidades
    if (discapacidades.length > 0) {
      const { data: discList, error: errDisc } = await supabase.schema('master_data').from('master_disabilities').select('id, name').in('name', discapacidades);
      if (errDisc) { console.error('[DEBUG-AUTH] error master_disabilities:', errDisc); throw errDisc; }
      
      if (discList && discList.length > 0) {
        const inserts = discList.map(d => ({ user_id: userId, disability_id: d.id }));
        const { error: errInsertDisc } = await supabase.schema('security.users').from('user_disabilities').insert(inserts);
        if (errInsertDisc) { console.error('[DEBUG-AUTH] error insert user_disabilities:', errInsertDisc); throw errInsertDisc; }
      }
    }

    // 6. Mapear e insertar medicamentos
    if (medicamentos.length > 0) {
      const { data: medList, error: errMed } = await supabase.schema('master_data').from('master_medications').select('id, name').in('name', medicamentos);
      if (errMed) { console.error('[DEBUG-AUTH] error master_medications:', errMed); throw errMed; }
      
      if (medList && medList.length > 0) {
        const inserts = medList.map(d => ({ user_id: userId, medication_id: d.id, medication_variety: 'Genérico' }));
        const { error: errInsertMed } = await supabase.schema('security.users').from('user_medications').insert(inserts);
        if (errInsertMed) { console.error('[DEBUG-AUTH] error insert user_medications:', errInsertMed); throw errInsertMed; }
      }
    }

    // 7. Insertar hábitos en security.users.user_habits_surveys
    if (habitos) {
      await supabase.schema('security.users').from('user_habits_surveys').insert({
        user_id: userId,
        nutrition_score: habitos.alimentacion,
        exercise_score: habitos.actividadFisica,
        work_environment_score: habitos.entornoLaboral,
        academic_environment_score: habitos.academico,
        primary_stressor: String(habitos.estres)
      });
    }

    return authData;
  },

  async signIn(email: string, password?: string) {
    if (password) {
      return supabase.auth.signInWithPassword({ email: email.trim(), password });
    }
    return supabase.auth.signInWithOtp({ email });
  },

  async signOut() {
    return supabase.auth.signOut();
  },

  async getSession() {
    return supabase.auth.getSession();
  },

  onAuthStateChange(callback: Parameters<typeof supabase.auth.onAuthStateChange>[0]) {
    return supabase.auth.onAuthStateChange(callback);
  },

  async resetPassword(email: string) {
    return supabase.auth.resetPasswordForEmail(email);
  },

  async getUserSettings(userId: string) {
    const { data, error } = await supabase.schema('security').from('users').select('*').eq('id', userId).single();
    if (error) throw error;
    return data;
  },

  async upgradeToPartner(userId: string) {
    const { data, error } = await supabase.schema('security').from('users').update({ role_id: 2 }).eq('id', userId).select().single();
    if (error) throw error;
    return data;
  },

  async upgradeToPlus(userId: string) {
    const { data, error } = await supabase.schema('security').from('users').update({ plan_type: 'plus' }).eq('id', userId).select().single();
    if (error) throw error;
    return data;
  }
};
