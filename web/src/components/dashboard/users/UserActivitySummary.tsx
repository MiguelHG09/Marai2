import React, { useEffect, useState } from 'react';
import styles from './UserActivitySummary.module.css';
import { supabase } from '../../../supabase';

export default function UserActivitySummary({ refreshTrigger }: { refreshTrigger?: number }) {
  const [data, setData] = useState<any>({
    retention_rate: 0,
    retention_change: '',
    suspension_rate: 0,
    suspension_change: '',
    weekly_activity: [
      { label: 'L', height: '0%' },
      { label: 'M', height: '0%' },
      { label: 'X', height: '0%' },
      { label: 'J', height: '0%' },
      { label: 'V', height: '0%' },
      { label: 'S', height: '0%' },
      { label: 'D', height: '0%' }
    ]
  });

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const token = session?.access_token;
        if (!token) return;

        const res = await fetch(`http://localhost:8001/api/v1/admin/users/activity`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const json = await res.json();
        if (json.status === 'success') {
          setData(json);
        }
      } catch (error) {
        console.error('Error fetching user activity:', error);
      }
    };
    fetchActivity();
  }, [refreshTrigger]);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h3 className={styles.title}>Resumen de actividad</h3>
        
        <h4 className={styles.subtitle}>USUARIOS ACTIVOS (SEMANA)</h4>
        <div className={styles.chartArea}>
          {data.weekly_activity.map((d: any, i: number) => (
            <div key={i} className={styles.bar} style={{ height: d.height }}></div>
          ))}
        </div>
        <div className={styles.barLabels}>
          {data.weekly_activity.map((d: any, i: number) => (
            <span key={i} className={styles.barLabel}>{d.label}</span>
          ))}
        </div>

        <div className={styles.metricRow}>
          <div className={styles.metricHeader}>
            <span className={styles.metricTitle}>Tasa de retención</span>
          </div>
          <div className={styles.metricValueContainer}>
            <span className={styles.metricValue}>{data.retention_rate}%</span>
            <span className={styles.metricChange}>{data.retention_change}</span>
          </div>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${data.retention_rate}%` }}></div>
          </div>
        </div>

        <div className={styles.metricRow}>
          <div className={styles.metricHeader}>
            <span className={styles.metricTitle}>Tasa de suspensión</span>
          </div>
          <div className={styles.metricValueContainer}>
            <span className={styles.metricValue}>{data.suspension_rate}%</span>
            <span className={styles.metricChange}>{data.suspension_change}</span>
          </div>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${data.suspension_rate}%`, backgroundColor: '#ef4444' }}></div>
          </div>
        </div>

      </div>

      <div className={styles.warningBox}>
        <div className={styles.warningIcon}>⚠️</div>
        <div className={styles.warningText}>
          <span className={styles.warningBold}>Recordatorio:</span> Los usuarios suspendidos no podrán acceder a sus historiales médicos hasta que su cuenta sea reactivada.
        </div>
      </div>
    </div>
  );
}
