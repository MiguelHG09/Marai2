import { useLocation, useNavigate } from 'react-router-dom';
import Logo from '../../common/Logo';
import { Colors } from '../../../constants/colors';
import { useAuth } from '../../../context/AuthContext';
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
  { path: '/negocio', label: 'Info de Negocio' },
  { path: '/escanear', label: 'Escanear QR' }
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  
  const handleLogout = async () => {
    await signOut();
    window.location.href = '/login';
  };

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
        onClick={handleLogout}
      >
        Salir
      </button>
    </aside>
  );
}
