import { useState } from 'react';
import { Colors } from '../../../constants/colors';
import styles from './Sidebar.module.css';

interface NavEntry {
  id: string;
  label: string;
}

// nav simple con texto
// glyph por ítem, patron de src/components/common/icons (ChartIcon, ShieldCheckIcon, etc.) 

const NAV_ITEMS: NavEntry[] = [
  { id: 'metricas', label: 'Métricas' },
  { id: 'catalogo', label: 'Catálogo' },
  { id: 'campanas', label: 'Campañas' },
  { id: 'mi-plan', label: 'Mi Plan' }
];

interface SidebarProps {
  activeItem?: string;
}

export default function Sidebar({ activeItem = 'metricas' }: SidebarProps) {
  const [active, setActive] = useState(activeItem);

  return (
    <aside className={styles.sidebar} style={{ backgroundColor: Colors.plusDark }}>
      <div className={styles.logo} style={{ color: Colors.white }}>
        <span>MAR</span>
        <span>AI</span>
      </div>

      <nav className={styles.nav}>
        {NAV_ITEMS.map(({ id, label }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              className={styles.navItem}
              style={{
                backgroundColor: isActive ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                color: isActive ? Colors.white : 'rgba(255, 255, 255, 0.65)'
              }}
              onClick={() => setActive(id)}
            >
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <button type="button" className={styles.logout} style={{ color: 'rgba(255, 255, 255, 0.65)' }}>
        Salir
      </button>
    </aside>
  );
}
