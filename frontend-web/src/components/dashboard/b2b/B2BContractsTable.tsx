import React from 'react';
import styles from './B2BContractsTable.module.css';

const mockContracts = [
  { name: 'Banco Atlántida', industry: 'Financiero', used: 245, total: 300, start: '01/01/2025', end: '01/01/2026', logoClass: styles.logo1, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg> },
  { name: 'Clínica Santa Fe', industry: 'Salud', used: 89, total: 100, start: '15/03/2025', end: '15/03/2026', logoClass: styles.logo2, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg> },
  { name: 'Constructora HN', industry: 'Construcción', used: 45, total: 50, start: '10/02/2025', end: '10/02/2026', logoClass: styles.logo3, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 22h20"></path><path d="M10 2v20"></path><path d="M14 10v12"></path><path d="M22 14v8"></path><path d="M2 14v8"></path></svg> },
  { name: 'LogiHonduras', industry: 'Logística', used: 120, total: 150, start: '05/11/2024', end: '05/11/2025', warning: true, logoClass: styles.logo4, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg> },
  { name: 'UNITEC', industry: 'Educación', used: 310, total: 400, start: '20/08/2024', end: '20/08/2025', warning: true, logoClass: styles.logo4, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg> },
  { name: 'TechStartup', industry: 'Tecnología', used: 18, total: 25, start: '01/04/2025', end: '01/04/2026', logoClass: styles.logo5, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg> },
];

export default function B2BContractsTable() {
  return (
    <div className={styles.card} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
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
