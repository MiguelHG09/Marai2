import React from 'react';
import styles from './UserTable.module.css';

const mockUsers = [
  { name: 'Ana Martínez', email: 'ana@email.com', plan: 'Premium', planIcon: '👑', registro: '12/01/2025', acceso: 'Hace 2 horas', estado: 'Activo' },
  { name: 'Carlos Reyes', email: 'carlos@email.com', plan: 'Regular', planIcon: '', registro: '08/03/2025', acceso: 'Hace 1 día', estado: 'Activo' },
  { name: 'María López', email: 'maria@email.com', plan: 'B2B', planIcon: '🏢', registro: '15/11/2024', acceso: 'Hace 5 min', estado: 'Activo' },
  { name: 'Jorge Paz', email: 'jorge@email.com', plan: 'Premium', planIcon: '👑', registro: '22/06/2024', acceso: 'Hace 3 días', estado: 'Activo' },
  { name: 'Laura Díaz', email: 'laura@email.com', plan: 'Regular', planIcon: '', registro: '30/09/2024', acceso: 'Hace 1 semana', estado: 'Suspendido' },
  { name: 'Pedro Ruiz', email: 'pedro@email.com', plan: 'Regular', planIcon: '', registro: '14/02/2025', acceso: 'Hace 2 días', estado: 'Activo' },
];

export default function UserTable({ activeFilter }: { activeFilter?: string }) {
  const filteredUsers = mockUsers.filter(u => {
    if (!activeFilter || activeFilter === 'Todos') return true;
    if (activeFilter === 'Suspendidos') return u.estado === 'Suspendido';
    return u.plan === activeFilter;
  });

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h3 className={styles.title}>Listado de Usuarios</h3>
        </div>
        
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>Usuario</th>
              <th className={styles.th}>Correo</th>
              <th className={styles.th}>Plan</th>
              <th className={styles.th}>Registro</th>
              <th className={styles.th}>Último Acceso</th>
              <th className={styles.th}>Estado</th>
              <th className={styles.th}></th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u, i) => (
              <tr key={i} className={styles.tr}>
                <td className={styles.td}>
                  <div className={styles.userCell}>
                    <div className={styles.avatar}></div>
                    <span className={styles.userName}>{u.name}</span>
                  </div>
                </td>
                <td className={`${styles.td} ${styles.email}`}>{u.email}</td>
                <td className={styles.td}>
                  <span className={`${styles.badge} ${u.plan === 'Premium' ? styles.badgePremium : u.plan === 'B2B' ? styles.badgeB2B : styles.badgeRegular}`}>
                    {u.plan} {u.planIcon}
                  </span>
                </td>
                <td className={`${styles.td} ${styles.dateText}`}>{u.registro}</td>
                <td className={`${styles.td} ${styles.dateText}`}>{u.acceso}</td>
                <td className={styles.td}>
                  <span className={`${styles.statusBadge} ${u.estado === 'Activo' ? styles.statusActive : styles.statusSuspended}`}>
                    {u.estado}
                  </span>
                </td>
                <td className={styles.td}>
                  <div className={styles.actions}>
                    <button className={styles.actionBtn}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button className={styles.actionBtn}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                    <button className={styles.actionBtn}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={styles.footer}>
          <span>Mostrando 1-6 de 14,283 usuarios</span>
          <div className={styles.pagination}>
            <button className={styles.pageBtn}>← Anterior</button>
            <button className={`${styles.pageBtn} ${styles.pageBtnActive}`}>1</button>
            <button className={styles.pageBtn}>2</button>
            <button className={styles.pageBtn}>3</button>
            <span>...</span>
            <button className={styles.pageBtn}>48</button>
            <button className={styles.pageBtn}>Siguiente →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
