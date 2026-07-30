import { supabase } from '../supabase';

export interface Disease {
  id: number;
  name: string;
  description?: string;
  severity_weight?: number;
}

export interface Disability {
  id: number;
  name: string;
  description?: string;
  severity_weight?: number;
}

export interface Medication {
  id: number;
  name: string;
  description?: string;
  disease_id?: number;
  impact_weight?: number;
}

export const healthService = {
  async getHealthMetrics() {
    const { count: diseasesCount } = await supabase
      .schema('master_data')
      .from('master_diseases')
      .select('*', { count: 'exact', head: true });
      
    const { count: medsCount } = await supabase
      .schema('master_data')
      .from('master_medications')
      .select('*', { count: 'exact', head: true });
      
    return {
      totalDiseases: diseasesCount || 0,
      totalMedications: medsCount || 0
    };
  },

  async getDiseases(): Promise<Disease[]> {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_diseases')
      .select('*')
      .order('id', { ascending: false });
      
    if (error) {
      console.error('Error fetching diseases:', error);
      return [];
    }
    return data || [];
  },
  
  async addDisease(disease: Omit<Disease, 'id'>) {
    const payload = {
      ...disease,
      severity_weight: 1 // Valor por defecto requerido por la base de datos
    };

    const { data, error } = await supabase
      .schema('master_data')
      .from('master_diseases')
      .insert([payload])
      .select();
      
    if (error) throw error;
    return data;
  },

  async getDisabilities(): Promise<Disability[]> {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_disabilities')
      .select('*')
      .order('id', { ascending: false });
      
    if (error) {
      console.error('Error fetching disabilities:', error);
      return [];
    }
    return data || [];
  },
  
  async addDisability(disability: Omit<Disability, 'id'>) {
    const payload = {
      ...disability,
      severity_weight: 1
    };

    const { data, error } = await supabase
      .schema('master_data')
      .from('master_disabilities')
      .insert([payload])
      .select();
      
    if (error) throw error;
    return data;
  },

  async getMedications(): Promise<Medication[]> {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_medications')
      .select('*')
      .order('id', { ascending: false });
      
    if (error) {
      console.error('Error fetching meds:', error);
      return [];
    }
    return data || [];
  },
  
  async addMedication(med: Omit<Medication, 'id'>) {
    const payload = {
      ...med,
      impact_weight: 1 // Valor por defecto requerido por la base de datos
    };

    const { data, error } = await supabase
      .schema('master_data')
      .from('master_medications')
      .insert([payload])
      .select();
      
    if (error) throw error;
    return data;
  }
};
