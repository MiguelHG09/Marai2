import React, { useEffect, useState } from 'react';
import styles from './PartnerModals.module.css';
import { supabase } from '../../../supabase';

interface AuditLogModalProps {
  partnerId: string;
  partnerName: string;
  onClose: () => void;
}

export default function AuditLogModal({ partnerId, partnerName, onClose }: AuditLogModalProps) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchLogs() {
      try {
        setLoading(true);
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error('No hay sesión activa.');

        const response = await fetch(`http://localhost:8001/api/v1/admin/partners/${partnerId}/audit-logs`, {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        });

        if (!response.ok) {
          throw new Error('Error al cargar la auditoría');
        }

        const data = await response.json();
        setLogs(data.logs || []);
      } catch (err: any) {
        console.error(err);
        setError('Error al cargar la auditoría');
      } finally {
        setLoading(false);
      }
    }
    fetchLogs();
  }, [partnerId]);

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>Auditoría de Suspensión</h3>
          <button onClick={onClose} className={styles.closeBtn}>&times;</button>
        </div>
        <div className={styles.body}>
          <p>Historial de bloqueos para: <strong>{partnerName}</strong></p>
          
          {loading && <p>Cargando registros...</p>}
          {error && <p className={styles.error}>{error}</p>}
          
          {!loading && !error && logs.length === 0 && (
            <p>No se encontraron registros de suspensión.</p>
          )}

          {!loading && !error && logs.length > 0 && (
            <div className={styles.logsContainer}>
              {logs.map((log) => (
                <div key={log.id} className={styles.logCard}>
                  <div className={styles.logHeader}>
                    <span><strong>Fecha:</strong> {new Date(log.executed_at).toLocaleString()}</span>
                    <span><strong>Admin ID:</strong> {log.admin_id.substring(0, 8)}...</span>
                  </div>
                  <div className={styles.logReason}>
                    <strong>Motivo:</strong>
                    <p>{log.new_state?.reason || 'Sin motivo especificado'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div className={styles.actions}>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
