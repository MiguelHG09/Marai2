import { Link } from 'react-router-dom';
import { Colors } from '../../constants/colors';
import Logo from './Logo';
import Button from './Button';
import styles from './Footer.module.css';

// Footer
export default function Footer() {
  return (
    <footer className={styles.footer} style={{ backgroundColor: Colors.textDarkWarm }}>
      <div className={styles.brand}>
        <Logo size="footer" />
        <p className={styles.copyright} style={{ color: Colors.textMutedWarm }}>
          © 2026 Marai. Todos los derechos reservados.
        </p>
      </div>

      <div className={styles.links}>
        <Link to="/terminos" className={styles.staticLink} style={{ color: Colors.textDisabledWarm, textDecoration: 'none' }}>
          Términos
        </Link>
        <Link to="/privacidad" className={styles.staticLink} style={{ color: Colors.textDisabledWarm, textDecoration: 'none' }}>
          Privacidad
        </Link>
        <Link to="/login" className={styles.loginLink} style={{ color: Colors.plus }}>
          Iniciar sesión
        </Link>
        <Button to="/registro" color="purple" variant="solid" size="sm">
          Soy Partner
        </Button>
      </div>
    </footer>
  );
}
