import React from 'react';
import styles from './B2BContractsTable.module.css';

const mockContracts = [
  { name: 'Banco Atlántida', industry: 'Financiero', used: 245, total: 300, start: '01/01/2025', end: '01/01/2026', logoClass: styles.logo1, icon: '🏦' },
  { name: 'Clínica Santa Fe', industry: 'Salud', used: 89, total: 100, start: '15/03/2025', end: '15/03/2026', logoClass: styles.logo2, icon: '🏥' },
  { name: 'Constructora HN', industry: 'Construcción', used: 45, total: 50, start: '10/02/2025', end: '10/02/2026', logoClass: styles.logo3, icon: '🏗️' },
  { name: 'LogiHonduras', industry: 'Logística', used: 120, total: 150, start: '05/11/2024', end: '05/11/2025', warning: true, logoClass: styles.logo4, icon: '📦' },
  { name: 'UNITEC', industry: 'Educación', used: 310, total: 400, start: '20/08/2024', end: '20/08/2025', warning: true, logoClass: styles.logo4, icon: '🎓' },
  { name: 'TechStartup', industry: 'Tecnología', used: 18, total: 25, start: '01/04/2025', end: '01/04/2026', logoClass: styles.logo5, icon: '💻' },
];

export default function B2BContractsTable() {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Contratos Empresariales</h3>
        <div className={styles.actions}>
          <button className={styles.btn}>Filtrar</button>
          <button className={styles.btn}>Exportar</button>
        </div>
      </div>
      
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>Empresa</th>
            <th className={styles.th}>Industria</th>
            <th className={styles.th}>Licencias</th>
            <th className={styles.th}>Inicio</th>
            <th className={styles.th}>Renovación</th>
          </tr>
        </thead>
        <tbody>
          {mockContracts.map((c, i) => {
            const percent = (c.used / c.total) * 100;
            const isNearLimit = percent > 85;
            
            return (
              <tr key={i} className={styles.tr}>
                <td className={styles.td}>
                  <div className={styles.companyCell}>
                    <div className={`${styles.logo} ${c.logoClass}`}>{c.icon}</div>
                    <span className={styles.nameText}>{c.name}</span>
                  </div>
                </td>
                <td className={styles.td}>
                  <span className={styles.industryText}>{c.industry}</span>
                </td>
                <td className={styles.td}>
                  <div className={styles.licenseContainer}>
                    <div className={styles.barBg}>
                      <div 
                        className={`${styles.barFill} ${c.warning || isNearLimit ? styles.barFillWarning : ''}`} 
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className={styles.licenseText}>{c.used} / {c.total}</span>
                  </div>
                </td>
                <td className={styles.td}>
                  <span className={styles.dateText}>{c.start}</span>
                </td>
                <td className={styles.td}>
                  <span className={`${styles.dateText} ${c.warning ? styles.dateWarning : ''}`}>{c.end}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
