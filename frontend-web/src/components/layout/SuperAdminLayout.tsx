import React, { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import styles from './SuperAdminLayout.module.css';
import { Colors } from '../../constants/colors';
import logoUrl from '../../assets/logo.svg';

interface SuperAdminLayoutProps {
  children: ReactNode;
}

export default function SuperAdminLayout({ children }: SuperAdminLayoutProps) {
  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.logoContainer}>
          <img src={logoUrl} alt="Marai Logo" className={styles.logoIcon} />
          <span className={styles.logoText}>Marai</span>
        </div>

        <nav className={styles.nav}>
          <NavLink 
            to="/admin" 
            end
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.navItemActive}` : styles.navItem}
          >
            <span className={styles.navIcon}>📊</span> Dashboard
          </NavLink>
          <NavLink 
            to="/admin/usuarios"
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.navItemActive}` : styles.navItem}
          >
            <span className={styles.navIcon}>👥</span> Usuarios
          </NavLink>
          <NavLink 
            to="/admin/salud"
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.navItemActive}` : styles.navItem}
          >
            <span className={styles.navIcon}>💊</span> Salud & Med.
          </NavLink>
          <NavLink 
            to="/admin/partners"
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.navItemActive}` : styles.navItem}
          >
            <span className={styles.navIcon}>🤝</span> Partners
          </NavLink>
          <NavLink 
            to="/admin/b2b"
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.navItemActive}` : styles.navItem}
          >
            <span className={styles.navIcon}>🏢</span> Empresas B2B
          </NavLink>
          <a href="#" className={styles.navItem}>
            <span className={styles.navIcon}>💰</span> Finanzas
          </a>
          <a href="#" className={styles.navItem}>
            <span className={styles.navIcon}>⚙️</span> Configuración
          </a>
        </nav>

        <div className={styles.profileContainer}>
          <div className={styles.profileInfo}>
            <div className={styles.avatar}>AP</div>
            <div className={styles.profileText}>
              <span className={styles.profileName}>Admin Principal</span>
              <span className={styles.profileRole}>Super Admin</span>
            </div>
          </div>
          <button className={styles.logoutBtn}>
            <span>🚪</span> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
}
