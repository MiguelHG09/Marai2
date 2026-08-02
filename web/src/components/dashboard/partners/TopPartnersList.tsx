import React, { useEffect, useState } from 'react';
import styles from './TopPartnersList.module.css';
import { supabase } from '../../../supabase';

const defaultIcons = [
  { class: styles.avatar1, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 10v4"></path><path d="M18 10v4"></path><path d="M2 12h20"></path><path d="M2 9v6"></path><path d="M22 9v6"></path></svg> },
  { class: styles.avatar2, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg> },
  { class: styles.avatar3, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg> },
  { class: styles.avatar4, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg> },
  { class: styles.avatar5, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg> },
];

export default function TopPartnersList() {
  const [topPartners, setTopPartners] = useState<any[]>([]);

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const response = await fetch('http://localhost:8001/api/v1/admin/partners', {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        });
        
        const data = await response.json();
        if (data.status === 'success') {
          // Filtramos solo los activos
          let activos = (data.partners || []).filter((p: any) => p.approval_status === 'approved');
          // Ordenamos por QRs descendente
          activos.sort((a: any, b: any) => (b.qrs || 0) - (a.qrs || 0));
          // Tomamos los primeros 5
          const first5 = activos.slice(0, 5);
          
          setTopPartners(first5.map((p: any, i: number) => ({
            name: p.commercial_name,
            category: p.business_category,
            qrs: p.qrs || 0,
            comm: `L.${(p.comision || 0).toLocaleString()}`,
            avatarClass: defaultIcons[i % defaultIcons.length].class,
            icon: defaultIcons[i % defaultIcons.length].icon
          })));
        }
      } catch (err) {
        console.error('Error fetching top partners:', err);
      }
    };

    fetchPartners();
  }, []);

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Partners Activos Destacados</h3>
      
      <div className={styles.list}>
        {topPartners.length === 0 ? (
          <p style={{ color: '#888', fontSize: '0.9rem', textAlign: 'center', margin: '1rem 0' }}>No hay partners activos aún.</p>
        ) : (
          topPartners.map((p, i) => (
            <div key={i} className={styles.item}>
              <div className={styles.info}>
                <div className={`${styles.avatar} ${p.avatarClass}`}>
                  {p.icon}
                </div>
                <div className={styles.details}>
                  <span className={styles.name}>{p.name}</span>
                  <span className={styles.category}>{p.category}</span>
                </div>
              </div>
              
              <div className={styles.stats}>
                <span className={styles.qrs}>{p.qrs} QRs</span>
                <span className={styles.commissionBadge}>{p.comm} Com.</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
