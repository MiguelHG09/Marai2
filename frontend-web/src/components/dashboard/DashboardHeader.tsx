import React from 'react';
import styles from './DashboardHeader.module.css';

interface DashboardHeaderProps {
  title: string;
  planLabel?: string;
}

export default function DashboardHeader({ title, planLabel = 'Resumen operativo del sistema Marai' }: DashboardHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.titleGroup}>
        <h1 className={styles.title}>{title}</h1>
        <span className={styles.subtitle}>{planLabel}</span>
      </div>

      <div className={styles.rightActions}>
        <div className={styles.searchBox}>
          <input type="text" placeholder="tu@empresa.com" className={styles.searchInput} />
        </div>
        <button className={styles.notificationBtn}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          <span className={styles.redDot}></span>
        </button>
      </div>
    </header>
  );
}
