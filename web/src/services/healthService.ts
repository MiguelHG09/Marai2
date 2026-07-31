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
  medication_type?: string;
  impact_weight?: number;
}

async function insertAuditLog(params: {
  adminId: string;
  targetTable: string;
  targetRecordId: number | string;
  actionType: string;
  previousState: Record<string, any> | null;
  newState: Record<string, any> | null;
}) {
  const { error } = await supabase
    .schema('security')
    .from('super_admin_audit_logs')
    .insert({
      admin_id: params.adminId,
      target_table: params.targetTable,
      target_record_id: String(params.targetRecordId),
      action_type: params.actionType,
      previous_state: params.previousState,
      new_state: params.newState,
    });

  if (error) {
    console.error('Error registrando auditoría:', error);
  }
}

export const healthService = {
  async getHealthMetrics() {
    const { count: diseasesCount } = await supabase
      .schema('master_data')
      .from('master_diseases')
      .select('*', { count: 'exact', head: true })
      .is('deleted_at', null);

    const { count: medsCount } = await supabase
      .schema('master_data')
      .from('master_medications')
      .select('*', { count: 'exact', head: true })
      .is('deleted_at', null);

    const { count: disabilitiesCount } = await supabase
      .schema('master_data')
      .from('master_disabilities')
      .select('*', { count: 'exact', head: true })
      .is('deleted_at', null);

    return {
      totalDiseases: diseasesCount || 0,
      totalMedications: medsCount || 0,
      totalDisabilities: disabilitiesCount || 0
    };
  },

  async getDiseases(): Promise<Disease[]> {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_diseases')
      .select('*')
      .is('deleted_at', null)
      .order('id', { ascending: false });
      
    if (error) {
      console.error('Error fetching diseases:', error);
      return [];
    }
    return data || [];
  },
  
  async addDisease(disease: { name: string; description?: string; severity_weight: number }, adminId: string) {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_diseases')
      .insert([disease])
      .select();

    if (error) throw error;

    if (data && data[0]) {
      await insertAuditLog({
        adminId,
        targetTable: 'master_diseases',
        targetRecordId: data[0].id,
        actionType: 'CREATE_DISEASE',
        previousState: null,
        newState: data[0],
      });
    }

    return data;
  },

  async updateDisease(id: number, changes: { name: string; description?: string; severity_weight: number }, adminId: string, previousState: Disease) {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_diseases')
      .update(changes)
      .eq('id', id)
      .select();

    if (error) throw error;

    if (data && data[0]) {
      await insertAuditLog({
        adminId,
        targetTable: 'master_diseases',
        targetRecordId: id,
        actionType: 'UPDATE_DISEASE',
        previousState,
        newState: data[0],
      });
    }

    return data;
  },

  async softDeleteDisease(id: number, adminId: string, previousState: Disease) {
    const deletedAt = new Date().toISOString();
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_diseases')
      .update({ deleted_at: deletedAt })
      .eq('id', id)
      .select();

    if (error) throw error;

    await insertAuditLog({
      adminId,
      targetTable: 'master_diseases',
      targetRecordId: id,
      actionType: 'DELETE_DISEASE',
      previousState,
      newState: data && data[0] ? data[0] : { ...previousState, deleted_at: deletedAt },
    });

    return data;
  },

  async getDisabilities(): Promise<Disability[]> {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_disabilities')
      .select('*')
      .is('deleted_at', null)
      .order('id', { ascending: false });
      
    if (error) {
      console.error('Error fetching disabilities:', error);
      return [];
    }
    return data || [];
  },
  
  async addDisability(disability: { name: string; description?: string; severity_weight: number }, adminId: string) {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_disabilities')
      .insert([disability])
      .select();

    if (error) throw error;

    if (data && data[0]) {
      await insertAuditLog({
        adminId,
        targetTable: 'master_disabilities',
        targetRecordId: data[0].id,
        actionType: 'CREATE_DISABILITY',
        previousState: null,
        newState: data[0],
      });
    }

    return data;
  },

  async updateDisability(id: number, changes: { name: string; description?: string; severity_weight: number }, adminId: string, previousState: Disability) {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_disabilities')
      .update(changes)
      .eq('id', id)
      .select();

    if (error) throw error;

    if (data && data[0]) {
      await insertAuditLog({
        adminId,
        targetTable: 'master_disabilities',
        targetRecordId: id,
        actionType: 'UPDATE_DISABILITY',
        previousState,
        newState: data[0],
      });
    }

    return data;
  },

  async softDeleteDisability(id: number, adminId: string, previousState: Disability) {
    const deletedAt = new Date().toISOString();
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_disabilities')
      .update({ deleted_at: deletedAt })
      .eq('id', id)
      .select();

    if (error) throw error;

    await insertAuditLog({
      adminId,
      targetTable: 'master_disabilities',
      targetRecordId: id,
      actionType: 'DELETE_DISABILITY',
      previousState,
      newState: data && data[0] ? data[0] : { ...previousState, deleted_at: deletedAt },
    });

    return data;
  },

  async getMedications(): Promise<Medication[]> {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_medications')
      .select('*')
      .is('deleted_at', null)
      .order('id', { ascending: false });
      
    if (error) {
      console.error('Error fetching meds:', error);
      return [];
    }
    return data || [];
  },
  
  async addMedication(med: { name: string; medication_type?: string; impact_weight: number }, adminId: string) {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_medications')
      .insert([med])
      .select();

    if (error) throw error;

    if (data && data[0]) {
      await insertAuditLog({
        adminId,
        targetTable: 'master_medications',
        targetRecordId: data[0].id,
        actionType: 'CREATE_MEDICATION',
        previousState: null,
        newState: data[0],
      });
    }

    return data;
  },

  async updateMedication(id: number, changes: { name: string; medication_type?: string; impact_weight: number }, adminId: string, previousState: Medication) {
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_medications')
      .update(changes)
      .eq('id', id)
      .select();

    if (error) throw error;

    if (data && data[0]) {
      await insertAuditLog({
        adminId,
        targetTable: 'master_medications',
        targetRecordId: id,
        actionType: 'UPDATE_MEDICATION',
        previousState,
        newState: data[0],
      });
    }

    return data;
  },

  async softDeleteMedication(id: number, adminId: string, previousState: Medication) {
    const deletedAt = new Date().toISOString();
    const { data, error } = await supabase
      .schema('master_data')
      .from('master_medications')
      .update({ deleted_at: deletedAt })
      .eq('id', id)
      .select();

    if (error) throw error;

    await insertAuditLog({
      adminId,
      targetTable: 'master_medications',
      targetRecordId: id,
      actionType: 'DELETE_MEDICATION',
      previousState,
      newState: data && data[0] ? data[0] : { ...previousState, deleted_at: deletedAt },
    });

    return data;
  }
};
