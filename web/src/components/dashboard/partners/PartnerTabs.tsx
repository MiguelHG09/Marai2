import React from 'react';
import styles from './PartnerTabs.module.css';
import { FilterOption } from '../../../pages/dashboard/PartnerManagementPage';

interface PartnerTabsProps {
  currentFilter: FilterOption;
  onFilterChange: (filter: FilterOption) => void;
}

export default function PartnerTabs({ currentFilter, onFilterChange }: PartnerTabsProps) {
  const tabs: FilterOption[] = ['Todos', 'Activos', 'Revocados'];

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
    </div>
  );
}
