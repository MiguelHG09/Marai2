import {
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import Button from '../common/Button';
import styles from './RegisterFormPanel.module.css';
import { authService } from '../../services/authService';

const categories = [
  'Terapia',
  'Ejercicio',
  'Mindfulness',
  'Nutrición',
] as const;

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

function validateField(
  field: keyof FormData,
  value: FormData[keyof FormData],
): string {
  switch (field) {
    case 'businessName': {
      const name = String(value).trim();

      if (!name) {
        return 'El nombre del negocio es obligatorio.';
      }

      if (name.length < 3) {
        return 'Debe contener al menos 3 caracteres.';
      }

      if (name.length > 100) {
        return 'No puede superar los 100 caracteres.';
      }

      return '';
    }

    case 'address': {
      const address = String(value).trim();

      if (!address) {
        return 'La dirección o URL es obligatoria.';
      }

      if (address.length < 5) {
        return 'Debe contener al menos 5 caracteres.';
      }

      if (address.length > 200) {
        return 'No puede superar los 200 caracteres.';
      }

      return '';
    }

    case 'category':
      return value
        ? ''
        : 'Selecciona una categoría clínica.';

    case 'email': {
      const email = String(value).trim();

      if (!email) {
        return 'El correo electrónico es obligatorio.';
      }

      if (!emailRegex.test(email)) {
        return 'Introduce un correo electrónico válido.';
      }

      if (email.length > 254) {
        return 'El correo electrónico es demasiado largo.';
      }

      return '';
    }

    case 'password': {
      const password = String(value);

      if (!password) {
        return 'La contraseña es obligatoria.';
      }

      if (password.length < 8) {
        return 'Debe contener al menos 8 caracteres.';
      }

      if (password.length > 64) {
        return 'No puede superar los 64 caracteres.';
      }

      if (!/[a-z]/.test(password)) {
        return 'Debe incluir al menos una letra minúscula.';
      }

      if (!/[A-Z]/.test(password)) {
        return 'Debe incluir al menos una letra mayúscula.';
      }

      if (!/\d/.test(password)) {
        return 'Debe incluir al menos un número.';
      }

      return '';
    }

    case 'acceptedTerms':
      return value
        ? ''
        : 'Debes aceptar los términos de afiliación.';

    default:
      return '';
  }
}

function validateForm(form: FormData): FormErrors {
  const errors: FormErrors = {};

  (Object.keys(form) as Array<keyof FormData>).forEach((field) => {
    const message = validateField(field, form[field]);

    if (message) {
      errors[field] = message;
    }
  });

  return errors;
}

export default function RegisterFormPanel() {
  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof FormData, boolean>>
  >({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState('');

  const currentErrors = validateForm(form);
  const isFormValid = Object.keys(currentErrors).length === 0;

  function updateField<K extends keyof FormData>(
    field: K,
    value: FormData[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    if (touched[field]) {
      const message = validateField(field, value);

      setErrors((current) => ({
        ...current,
        [field]: message || undefined,
      }));
    }

    setServerError('');
  }

  function handleInputChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const { name, value, type, checked } = event.target;
    const field = name as keyof FormData;

    updateField(
      field,
      (type === 'checkbox' ? checked : value) as FormData[typeof field],
    );
  }

  function handleBlur(field: keyof FormData) {
    setTouched((current) => ({
      ...current,
      [field]: true,
    }));

    const message = validateField(field, form[field]);

    setErrors((current) => ({
      ...current,
      [field]: message || undefined,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateForm(form);

    setTouched({
      businessName: true,
      address: true,
      category: true,
      email: true,
      password: true,
      acceptedTerms: true,
    });

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setIsSubmitting(true);
      setServerError('');

      await authService.registerPartner({
        businessName: form.businessName.trim(),
        address: form.address.trim(),
        category: form.category,
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      setIsSuccess(true);
    } catch (error: any) {
      setServerError(error.message || 'Ocurrió un error inesperado al registrar el negocio.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSuccess) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.title}>¡Registro Exitoso!</h2>
          <p className={styles.description}>
            Tu cuenta ha sido creada correctamente. Actualmente se encuentra sujeta a revisión 
            por parte de nuestro equipo administrativo para garantizar la seguridad de la red. 
            Te notificaremos en breve.
          </p>
        </div>
        <div style={{ marginTop: '2rem' }}>
          <Button 
            color="teal" 
            size="lg"
            onClick={() => window.location.href = '/'}
          >
            Volver al inicio
          </Button>
        </div>
      </div>
    );
  }

  return (
    <section className={styles.panel}>
      <div className={styles.formContainer}>
        <header className={styles.header}>
          <h2>Registra tu negocio</h2>

          <p>
            Completa los datos y un administrador revisará tu solicitud en
            24–48h.
          </p>
        </header>

        <form
          className={styles.form}
          onSubmit={handleSubmit}
          noValidate
        >
          {serverError && (
              <div style={{ backgroundColor: '#FEE2E2', color: '#B91C1C', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
                {serverError}
              </div>
            )}

          <label className={styles.field}>
            <span>Nombre del negocio</span>

            <input
              type="text"
              name="businessName"
              value={form.businessName}
              placeholder="Ej: Yoga Studio Central"
              maxLength={100}
              aria-invalid={Boolean(errors.businessName)}
              aria-describedby="businessName-error"
              onChange={handleInputChange}
              onBlur={() => handleBlur('businessName')}
            />

            {errors.businessName && (
              <span
                id="businessName-error"
                className={styles.errorMessage}
              >
                {errors.businessName}
              </span>
            )}
          </label>

          <label className={styles.field}>
            <span>Dirección física o URL del sitio web</span>

            <input
              type="text"
              name="address"
              value={form.address}
              placeholder="www.tuempresa.com o Calle Principal #123"
              maxLength={200}
              aria-invalid={Boolean(errors.address)}
              aria-describedby="address-error"
              onChange={handleInputChange}
              onBlur={() => handleBlur('address')}
            />

            {errors.address && (
              <span
                id="address-error"
                className={styles.errorMessage}
              >
                {errors.address}
              </span>
            )}
          </label>

          <div className={styles.categorySection}>
            <label className={styles.field}>
              <span>
                Categoría clínica{' '}
                <strong className={styles.required}>*</strong>
              </span>

              <select
                name="category"
                value={form.category}
                aria-invalid={Boolean(errors.category)}
                aria-describedby="category-error"
                onChange={(event) =>
                  updateField('category', event.target.value)
                }
                onBlur={() => handleBlur('category')}
              >
                <option value="">Selecciona una opción</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            {errors.category ? (
              <div
                id="category-error"
                className={styles.categoryWarning}
              >
                <span className={styles.warningIcon}>!</span>
                <p>{errors.category}</p>
              </div>
            ) : (
              !form.category && (
                <div className={styles.categoryWarning}>
                  <span className={styles.warningIcon}>!</span>

                  <p>
                    La categoría clínica es obligatoria — determina a qué
                    usuarios te recomendamos.
                  </p>
                </div>
              )
            )}

            <div className={styles.tags}>
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`${styles.tag} ${
                    form.category === category
                      ? styles.tagSelected
                      : ''
                  }`}
                  aria-pressed={form.category === category}
                  onClick={() => {
                    updateField('category', category);
                    setTouched((current) => ({
                      ...current,
                      category: true,
                    }));
                    setErrors((current) => ({
                      ...current,
                      category: undefined,
                    }));
                  }}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.twoColumns}>
            <label className={styles.field}>
              <span>Correo electrónico</span>

              <input
                type="email"
                name="email"
                value={form.email}
                placeholder="contacto@negocio.com"
                maxLength={254}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby="email-error"
                onChange={handleInputChange}
                onBlur={() => handleBlur('email')}
              />

              {errors.email && (
                <span
                  id="email-error"
                  className={styles.errorMessage}
                >
                  {errors.email}
                </span>
              )}
            </label>

            <label className={styles.field}>
              <span>Contraseña</span>

              <div className={styles.passwordWrapper}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  placeholder="Mín. 8 caracteres"
                  maxLength={64}
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby="password-error"
                  onChange={handleInputChange}
                  onBlur={() => handleBlur('password')}
                />

                <button
                  type="button"
                  className={styles.passwordButton}
                  aria-label={
                    showPassword
                      ? 'Ocultar contraseña'
                      : 'Mostrar contraseña'
                  }
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                >
                  {showPassword ? 'Ocultar' : 'Ver'}
                </button>
              </div>

              {errors.password && (
                <span
                  id="password-error"
                  className={styles.errorMessage}
                >
                  {errors.password}
                </span>
              )}
            </label>
          </div>

          <div>
            <label className={styles.terms}>
              <input
                type="checkbox"
                name="acceptedTerms"
                checked={form.acceptedTerms}
                aria-invalid={Boolean(errors.acceptedTerms)}
                onChange={handleInputChange}
                onBlur={() => handleBlur('acceptedTerms')}
              />

              <span>
                Acepto los{' '}
                <a href="/terminos">
                  términos de afiliación de Marai
                </a>{' '}
                y confirmo que tengo autorización para registrar este
                negocio.
              </span>
            </label>

            {errors.acceptedTerms && (
              <span className={styles.termsError}>
                {errors.acceptedTerms}
              </span>
            )}
            <div className={styles.submitWrapper}>
              <Button
                type="submit"
                color="amber"
                size="lg"
                className={styles.submitButton}
                disabled={isSubmitting || !isFormValid}
              >
                {isSubmitting ? 'Registrando...' : 'Solicitar Afiliación'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}