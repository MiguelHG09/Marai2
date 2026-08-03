import { supabase } from '../supabase';

export interface RegisterPartnerData {
  businessName: string;
  address: string;
  category: string;
  email: string;
  password?: string;
}

// Servicio de auto-registro de negocios: crea la cuenta pero la deja en estado "pending",
// por lo que useAuth.login la bloqueará hasta que un super admin la apruebe.
export const authService = {
  async registerPartner(data: RegisterPartnerData) {
    // 1. Crear usuario en Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password || 'Temporary123!', // Si usamos signup sin password a futuro, aunque acá es obligatorio
    });

    if (authError) {
      if (authError.message.includes('User already registered') || authError.message.includes('already exists')) {
        throw new Error('Este correo electrónico ya está registrado.');
      }
      throw authError;
    }
    
    if (!authData.user) {
      throw new Error("No se pudo crear el usuario");
    }

    const userId = authData.user.id;

    // 2. Insertar en tabla maestra de seguridad (Rol 2 = Partner)
    const { error: securityError } = await supabase.schema('security').from('users').insert({
      id: userId,
      role_id: 2, 
      email: data.email,
      terms_accepted_at: new Date().toISOString(),
      is_active: true
    });

    if (securityError) {
      console.error('Error insertando en security.users:', securityError);
      // Supabase Auth se creó pero falló esto. Idealmente usaríamos funciones edge para rollback,
      // pero por ahora lanzamos el error para visibilidad.
      throw new Error('Error de sistema al asignar permisos de partner.');
    }

    // 3. Crear el perfil en partners.partner_profiles
    const { error: profileError } = await supabase.schema('partners').from('partner_profiles').insert({
      user_id: userId,
      commercial_name: data.businessName,
      business_category: data.category,
      // Guardaremos la dirección en otro campo o la usaremos en metadata si es necesario, 
      // por ahora el schema solo pide commercial_name y business_category. Si hay logo_url, podemos usar address ahí
      // Ojo: en la DB `partner_profiles` no hay un campo 'address' en el schema provisto, 
      // solo commercial_name, business_category, logo_url, partner_tier, approval_status
      // Usaremos logo_url temporalmente para guardar la URL proporcionada.
      logo_url: data.address,
      approval_status: 'pending'
    });

    if (profileError) {
      console.error('Error insertando perfil de partner:', profileError);
      throw new Error('Error guardando los datos comerciales del partner.');
    }

    return true;
  }
};
