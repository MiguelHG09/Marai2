import { useLocation, useNavigate } from 'react-router-dom';
import { Colors } from '../../../constants/colors';
import styles from './Sidebar.module.css';

interface NavEntry {
  path: string;
  label: string;
}

// nav simple con texto
// glyph por ítem, patron de src/components/common/icons (ChartIcon, ShieldCheckIcon, etc.)

const NAV_ITEMS: NavEntry[] = [
  { path: '/dashboard', label: 'Métricas' },
  { path: '/catalogo', label: 'Catálogo' },
  { path: '/campanas', label: 'Campañas' },
  { path: '/mi-plan', label: 'Mi Plan' }
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside className={styles.sidebar} style={{ backgroundColor: Colors.plusDark }}>
      <div className={styles.logo} style={{ color: Colors.white }}>
        <span>MAR</span>
        <span>AI</span>
      </div>

      <nav className={styles.nav}>
        {NAV_ITEMS.map(({ path, label }) => {
          const isActive = location.pathname === path;
          return (
            <button
              key={path}
              type="button"
              className={styles.navItem}
              style={{
                backgroundColor: isActive ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                color: isActive ? Colors.white : 'rgba(255, 255, 255, 0.65)'
              }}
              onClick={() => navigate(path)}
            >
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        className={styles.logout}
        style={{ color: 'rgba(255, 255, 255, 0.65)' }}
        onClick={() => navigate('/login')}
      >
        Salir
      </button>
    </aside>
  );
}
