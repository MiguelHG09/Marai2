import { useState, type ChangeEvent, type FormEvent } from 'react';
import Button from '../common/Button';
import styles from './RegisterFormPanel.module.css';
import { supabase } from '../../supabase';

const categories = ['Terapia', 'Ejercicio', 'Mindfulness', 'Nutricion'] as const;

type FormData = {
  businessName: string;
  address: string;
  category: string;
  email: string;
  password: string;
  acceptedTerms: boolean;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

const initialForm: FormData = {
  businessName: '',
  address: '',
  category: '',
  email: '',
  password: '',
  acceptedTerms: false,
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(field: keyof FormData, value: FormData[keyof FormData]): string {
  switch (field) {
    case 'businessName': {
      const name = String(value).trim();
      if (!name) return 'El nombre del negocio es obligatorio.';
      if (name.length < 3) return 'Debe contener al menos 3 caracteres.';
      if (name.length > 100) return 'No puede superar los 100 caracteres.';
      return '';
    }
    case 'address': {
      const address = String(value).trim();
      if (!address) return 'La direccion o URL es obligatoria.';
      if (address.length < 5) return 'Debe contener al menos 5 caracteres.';
      return '';
    }
    case 'category':
      return value ? '' : 'Selecciona una categoria clinica.';
    case 'email': {
      const email = String(value).trim();
      if (!email) return 'El correo electronico es obligatorio.';
      if (!emailRegex.test(email)) return 'Introduce un correo electronico valido.';
      return '';
    }
    case 'password': {
      const password = String(value);
      if (!password) return 'La contrasena es obligatoria.';
      if (password.length < 8) return 'Debe contener al menos 8 caracteres.';
      if (!/[a-z]/.test(password)) return 'Debe incluir al menos una letra minuscula.';
      if (!/[A-Z]/.test(password)) return 'Debe incluir al menos una letra mayuscula.';
      if (!/\d/.test(password)) return 'Debe incluir al menos un numero.';
      return '';
    }
    case 'acceptedTerms':
      return value ? '' : 'Debes aceptar los terminos de afiliacion.';
    default:
      return '';
  }
}

function validateForm(form: FormData): FormErrors {
  const errors: FormErrors = {};
  (Object.keys(form) as Array<keyof FormData>).forEach((field) => {
    const message = validateField(field, form[field]);
    if (message) errors[field] = message;
  });
  return errors;
}

export default function RegisterFormPanel() {
  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState('');
  const [trackingId, setTrackingId] = useState('');

  const currentErrors = validateForm(form);
  const isFormValid = Object.keys(currentErrors).length === 0;

  function updateField<K extends keyof FormData>(field: K, value: FormData[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    if (touched[field]) {
      const message = validateField(field, value);
      setErrors((current) => ({ ...current, [field]: message || undefined }));
    }
    setServerError('');
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const target = event.target as HTMLInputElement;
    const { name, value, type, checked } = target;
    const field = name as keyof FormData;
    updateField(field, (type === 'checkbox' ? checked : value) as FormData[typeof field]);
  }

  function handleBlur(field: keyof FormData) {
    setTouched((current) => ({ ...current, [field]: true }));
    const message = validateField(field, form[field]);
    setErrors((current) => ({ ...current, [field]: message || undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateForm(form);

    setTouched({
      businessName: true, address: true, category: true,
      email: true, password: true, acceptedTerms: true,
    });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setIsSubmitting(true);
      setServerError('');

      // 1. Registro en Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      if (authError) throw authError;

      const userId = authData.user?.id;
      if (!userId) throw new Error("No se pudo obtener el identificador del usuario.");

      // 2. NUEVO PASO: Insertar en tu tabla custom security.users
      const { error: securityUserError } = await supabase
        .schema('security')
        .from('users')
        .insert([{
          id: userId,
          role_id: 2, // 2 = Rol de Partner
          email: form.email.trim().toLowerCase(),
          terms_accepted_at: new Date().toISOString()
        }]);

      if (securityUserError) throw new Error("Error interno al crear usuario de seguridad: " + securityUserError.message);

      // 3. Insertar en partner_profiles
      const { error: profileError } = await supabase
        .schema('partners')
        .from('partner_profiles')
        .insert([{
          user_id: userId,
          commercial_name: form.businessName.trim(),
          business_category: form.category,
          partner_tier: 'freemium',
          approval_status: 'pending'
        }]);

      if (profileError) throw profileError;

      // 4. Generar Tracking ID
      setTrackingId(userId.substring(0, 8));
      setIsSuccess(true);

    } catch (error: any) {
      console.error(error);
      setServerError(error.message || 'Ocurrio un error inesperado al registrar el negocio.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSuccess) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.title}>Registro Exitoso</h2>
          <p className={styles.description}>
            Tu cuenta ha sido creada correctamente. Actualmente se encuentra sujeta a revision
            por parte de nuestro equipo administrativo para garantizar la seguridad de la red.
          </p>
          <div style={{ backgroundColor: '#F3F4F6', padding: '1.5rem', borderRadius: '8px', margin: '2rem 0', textAlign: 'center', border: '1px dashed #9CA3AF' }}>
            <p style={{ fontSize: '0.875rem', color: '#4B5563', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Tu Numero de Seguimiento</p>
            <p style={{ fontSize: '2.5rem', fontWeight: '900', color: '#111827', letterSpacing: '4px', fontFamily: 'monospace' }}>{trackingId}</p>
            <p style={{ fontSize: '0.85rem', color: '#6B7280', marginTop: '0.5rem' }}>Guarda este codigo para consultar el estado de tu solicitud.</p>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button color="teal" size="lg" onClick={() => window.location.href = '/'}>
            Volver al inicio
          </Button>
        </div>
      </div>
    );
  }

  return (
    <section className={styles.panel} style={{ padding: '2rem', flex: 1, backgroundColor: '#FFFFFF' }}>
      <div className={styles.formContainer} style={{ maxWidth: '600px', margin: '0 auto' }}>
        <header className={styles.header} style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>Registra tu negocio</h2>
          <p style={{ color: '#6B7280' }}>Completa los datos y un administrador revisara tu solicitud en 24-48h.</p>
        </header>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {serverError && (
            <div style={{ backgroundColor: '#FEE2E2', color: '#B91C1C', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
              {serverError}
            </div>
          )}

          <label className={styles.field} style={{ display: 'block', marginBottom: '1.5rem' }}>
            <span style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Nombre del negocio</span>
            <input
              type="text"
              name="businessName"
              value={form.businessName}
              placeholder="Ej: Yoga Studio Central"
              maxLength={100}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #D1D5DB' }}
              onChange={handleInputChange}
              onBlur={() => handleBlur('businessName')}
            />
            {errors.businessName && <span className={styles.errorMessage} style={{ color: '#EF4444', fontSize: '0.875rem' }}>{errors.businessName}</span>}
          </label>

          <label className={styles.field} style={{ display: 'block', marginBottom: '1.5rem' }}>
            <span style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Direccion fisica o URL del sitio web</span>
            <input
              type="text"
              name="address"
              value={form.address}
              placeholder="www.tuempresa.com o Calle Principal #123"
              maxLength={200}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #D1D5DB' }}
              onChange={handleInputChange}
              onBlur={() => handleBlur('address')}
            />
            {errors.address && <span className={styles.errorMessage} style={{ color: '#EF4444', fontSize: '0.875rem' }}>{errors.address}</span>}
          </label>

          <div className={styles.categorySection} style={{ marginBottom: '1.5rem' }}>
            <span style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '500', color: '#374151' }}>
              Categoria clinica <strong style={{ color: '#EF4444' }}>*</strong>
            </span>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  style={{
                    padding: '0.5rem 1.25rem',
                    borderRadius: '9999px',
                    border: form.category === cat ? '2px solid #0D9488' : '1px solid #D1D5DB',
                    fontSize: '0.875rem',
                    backgroundColor: form.category === cat ? '#E6F4F1' : '#FFFFFF',
                    color: form.category === cat ? '#0D9488' : '#4B5563',
                    fontWeight: form.category === cat ? '600' : '400',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease-in-out'
                  }}
                  onClick={() => {
                    updateField('category', cat);
                    setTouched((current) => ({ ...current, category: true }));
                    setErrors((current) => ({ ...current, category: undefined }));
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
            {errors.category && <span style={{ display: 'block', color: '#EF4444', fontSize: '0.875rem', marginTop: '0.5rem' }}>{errors.category}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <label className={styles.field}>
              <span style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Correo electronico</span>
              <input
                type="email"
                name="email"
                value={form.email}
                placeholder="contacto@negocio.com"
                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                onChange={handleInputChange}
                onBlur={() => handleBlur('email')}
              />
              {errors.email && <span className={styles.errorMessage} style={{ color: '#EF4444', fontSize: '0.875rem' }}>{errors.email}</span>}
            </label>

            <label className={styles.field}>
              <span style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Contrasena</span>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  placeholder="Min. 8 caracteres"
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #D1D5DB' }}
                  onChange={handleInputChange}
                  onBlur={() => handleBlur('password')}
                />
                <button
                  type="button"
                  style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#6B7280', cursor: 'pointer', fontSize: '0.875rem' }}
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? 'Ocultar' : 'Ver'}
                </button>
              </div>
              {errors.password && <span className={styles.errorMessage} style={{ color: '#EF4444', fontSize: '0.875rem' }}>{errors.password}</span>}
            </label>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                name="acceptedTerms"
                checked={form.acceptedTerms}
                style={{ marginTop: '0.25rem' }}
                onChange={handleInputChange}
                onBlur={() => handleBlur('acceptedTerms')}
              />
              <span style={{ fontSize: '0.875rem', color: '#4B5563' }}>
                Acepto los <a href="/terminos" style={{ color: '#4F46E5', textDecoration: 'underline' }}>terminos de afiliacion de Marai</a> y confirmo que tengo autorizacion para registrar este negocio.
              </span>
            </label>
            {errors.acceptedTerms && <span style={{ display: 'block', color: '#EF4444', fontSize: '0.875rem', marginTop: '0.5rem' }}>{errors.acceptedTerms}</span>}
          </div>
          <div style={{ marginTop: '1rem', width: '100%' }}>

            <Button type="submit" color="amber" size="lg" disabled={isSubmitting || !isFormValid}>
              {isSubmitting ? 'Registrando...' : 'Enviar solicitud'}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
} 