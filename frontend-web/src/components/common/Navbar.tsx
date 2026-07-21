import { useState } from 'react';
import { Colors } from '../../constants/colors';
import Logo from './Logo';
import Button from './Button';
import styles from './Navbar.module.css';

// Header fijo — Figma nodo 21:3
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      className={styles.header}
      style={{ backgroundColor: Colors.white, borderBottom: `1px solid ${Colors.dividerWarm}` }}
    >
      <Logo size="header" />

      <nav className={styles.links} style={{ color: Colors.textBodyWarm }}>
        <span>Para Empresas</span>
        <span>Para Negocios</span>
      </nav>

      <div className={styles.ctaDesktop}>
        <Button to="/registro" color="purple" variant="solid" size="sm">
          Soy Partner
        </Button>
      </div>

      <button
        type="button"
        className={styles.hamburger}
        aria-label="Abrir menú"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span className={styles.hamburgerBar} style={{ backgroundColor: Colors.textDarkWarm }} />
        <span className={styles.hamburgerBar} style={{ backgroundColor: Colors.textDarkWarm }} />
        <span className={styles.hamburgerBar} style={{ backgroundColor: Colors.textDarkWarm }} />
      </button>

      {menuOpen && (
        <div
          className={`${styles.mobilePanel} ${styles.mobilePanelOpen}`}
          style={{ backgroundColor: Colors.white, borderBottom: `1px solid ${Colors.dividerWarm}` }}
        >
          <span style={{ color: Colors.textBodyWarm }}>Para Empresas</span>
          <span style={{ color: Colors.textBodyWarm }}>Para Negocios</span>
          <Button to="/registro" color="purple" variant="solid" size="sm" onClick={() => setMenuOpen(false)}>
            Soy Partner
          </Button>
        </div>
      )}
    </header>
  );
}
