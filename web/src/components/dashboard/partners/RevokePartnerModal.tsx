import React, { useState } from 'react';
import styles from './PartnerModals.module.css';

interface RevokePartnerModalProps {
  partnerId: string;
  partnerName: string;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}

export default function RevokePartnerModal({ partnerId, partnerName, onClose, onConfirm }: RevokePartnerModalProps) {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    
    setIsSubmitting(true);
    try {
      await onConfirm(reason);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>Revocar Acceso a Partner</h3>
          <button onClick={onClose} className={styles.closeBtn}>&times;</button>
        </div>
        <div className={styles.body}>
          <p>Vas a suspender la cuenta de <strong>{partnerName}</strong>.</p>
          <p className={styles.warning}>Esta acción inhabilitará el inicio de sesión del partner y marcará su estado como rechazado.</p>
          
          <form onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label htmlFor="reason">Motivo de la revocación (Auditoría):</label>
              <textarea 
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Escribe la razón detallada de la suspensión..."
                required
                rows={4}
              />
            </div>
            <div className={styles.actions}>
              <button type="button" onClick={onClose} className={styles.cancelBtn} disabled={isSubmitting}>
                Cancelar
              </button>
              <button type="submit" className={styles.confirmBtn} disabled={isSubmitting || !reason.trim()}>
                {isSubmitting ? 'Revocando...' : 'Confirmar Revocación'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
