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

export default function UserTable() {
  return (
    <div className={styles.container}>
      <div className={styles.filters}>
        <div className={styles.tabs}>
          <button className={`${styles.tab} ${styles.tabActive}`}>Todos</button>
          <button className={styles.tab}>Premium</button>
          <button className={styles.tab}>Regular</button>
          <button className={styles.tab}>B2B</button>
          <button className={styles.tab}>Suspendidos</button>
        </div>
        <button className={styles.advancedFilterBtn}>
          ⚙️ Filtros avanzados
        </button>
      </div>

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
            {mockUsers.map((u, i) => (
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
                    <button className={styles.actionBtn}>✏️</button>
                    <button className={styles.actionBtn}>🗑️</button>
                    <button className={styles.actionBtn}>⋮</button>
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
