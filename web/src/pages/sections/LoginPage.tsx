import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Colors } from '../../constants/colors';
import Logo from '../../components/common/Logo';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import MailIcon from '../../components/common/icons/MailIcon';
import LockIcon from '../../components/common/icons/LockIcon';
import WarningIcon from '../../components/common/icons/WarningIcon';
import { useAuth } from '../../hooks/useAuth';
import styles from './LoginPage.module.css';

const ROLE_REDIRECTS = [
  { role: 'Role Partner', destination: '→ Dashboard de métricas', dotColor: Colors.primaryDark },
  { role: 'Role Empresa', destination: '→ Dashboard de equipo', dotColor: Colors.primaryDark },
  { role: 'Role Admin', destination: '→ Super Admin', dotColor: Colors.primaryDark },
  { role: 'Usuario final', destination: '→ Descarga la app móvil', dotColor: Colors.stateEstres },
];

// Página de login del portal para Partners/Empresas/Admin. La lógica de negocio (incluida la
// intercepción de cuentas no aprobadas) vive en el hook useAuth; esta página solo captura el
// formulario y muestra el error que ese hook retorne.
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuth();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    login(email, password);
  }

  return (
    <div className={styles.page} style={{ backgroundColor: Colors.background }}>
      <div className={styles.card} style={{ backgroundColor: Colors.white, borderColor: Colors.borderWarm }}>
        <Logo size="header" />

        <p className={styles.subtitle} style={{ color: Colors.textMutedWarm }}>
          Portal para Partners y Empresas
        </p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <Input
            id="email"
            label="Correo electrónico"
            type="email"
            value={email}
            onChange={setEmail}
            icon={<MailIcon color={Colors.textDisabledWarm} />}
            placeholder="tu@empresa.com"
            autoComplete="email"
          />

          <Input
            id="password"
            label="Contraseña"
            type="password"
            value={password}
            onChange={setPassword}
            icon={<LockIcon color={Colors.textDisabledWarm} />}
            placeholder="••••••••"
            autoComplete="current-password"
          />

          <div className={styles.forgotRow}>
            <span className={styles.forgotLink} style={{ color: Colors.plus }}>
              ¿Olvidaste tu contraseña?
            </span>
          </div>

          {error && (
            <p className={styles.errorBanner} style={{ color: Colors.danger }}>
              {error}
            </p>
          )}

          <Button type="submit" color="purple" variant="solid" size="md" className={styles.submitButton} disabled={loading}>
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </Button>
        </form>

        <div className={styles.roleBox} style={{ backgroundColor: Colors.plusLight }}>
          <p className={styles.roleBoxTitle} style={{ color: Colors.plusDark }}>
            Según tu rol serás redirigido a:
          </p>
          {ROLE_REDIRECTS.map((item) => (
            <div key={item.role} className={styles.roleRow}>
              <span className={styles.roleDot} style={{ backgroundColor: item.dotColor }} />
              <span className={styles.roleLabel} style={{ color: item.dotColor }}>
                {item.role}
              </span>
              <span className={styles.roleDestination} style={{ color: Colors.textMutedWarm }}>
                {item.destination}
              </span>
            </div>
          ))}
        </div>

        <div
          className={styles.alertBox}
          style={{ backgroundColor: Colors.stateEstresLight, borderColor: Colors.stateEstres }}
        >
          <span className={styles.alertIcon}>
            <WarningIcon color={Colors.partnerDark} />
          </span>
          <p className={styles.alertText} style={{ color: Colors.partnerDark }}>
            Esta plataforma es para Partners y Empresas. <strong>Descarga la app Marai</strong> para tu
            experiencia personal.
          </p>
        </div>

        <p className={styles.footerText} style={{ color: Colors.textMutedWarm }}>
          ¿Quieres ser Partner?{' '}
          <Link to="/registro" className={styles.footerLink} style={{ color: Colors.plusDark }}>
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
