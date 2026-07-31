import React from 'react';
import styles from './PartnerTabs.module.css';
import { FilterOption } from '../../../pages/dashboard/PartnerManagementPage';

interface PartnerTabsProps {
  currentFilter: FilterOption;
  onFilterChange: (filter: FilterOption) => void;
  onExport: () => void;
}

export default function PartnerTabs({ currentFilter, onFilterChange, onExport }: PartnerTabsProps) {
  const tabs: FilterOption[] = ['Todos', 'Activos', 'Suspendidos', 'Rechazados'];

  return (
    <div className={styles.container}>
      <div className={styles.tabs}>
        {tabs.map(tab => (
          <button 
            key={tab}
            className={`${styles.tab} ${currentFilter === tab ? styles.tabActive : ''}`}
            onClick={() => onFilterChange(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <button className={styles.exportBtn} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={onExport}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
        Exportar
      </button>
    </div>
  );
}
