import { Colors } from '../../constants/colors';
import logoIcon from '../../assets/logo.svg';
import styles from './Logo.module.css';

type LogoProps = {
  size?: 'header' | 'footer';
};

// Isotipo + wordmark "MARAI" — Figma nodo 21:4 (header) / 21:270 (footer, sin isotipo)
export default function Logo({ size = 'header' }: LogoProps) {
  return (
    <span className={`${styles.logo} ${styles[size]}`}>
      {size === 'header' && <img src={logoIcon} alt="Marai" className={styles.icon} />}
      <span className={styles.wordmark} style={{ color: Colors.primaryDark }}>
        MARAI
      </span>
    </span>
  );
}
