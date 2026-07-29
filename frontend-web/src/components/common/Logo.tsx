import { Colors } from '../../constants/colors';
import logoIcon from '../../assets/logo.svg';
import styles from './Logo.module.css';

import { Link } from 'react-router-dom';

type LogoProps = {
  size?: 'header' | 'footer';
};

// Isotipo + "MARAI"
export default function Logo({ size = 'header' }: LogoProps) {
  return (
    <Link to="/" style={{ textDecoration: 'none' }}>
      <span className={`${styles.logo} ${styles[size]}`}>
        {size === 'header' && <img src={logoIcon} alt="Marai" className={styles.icon} />}
        <span className={styles.wordmark} style={{ color: Colors.primaryDark }}>
          MARAI
        </span>
      </span>
    </Link>
  );
}
