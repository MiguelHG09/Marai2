import React from 'react';
import styles from './Modal.module.css';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  isLoading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDeleteModal({ isOpen, title, message, isLoading, onCancel, onConfirm }: ConfirmDeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>{title}</h3>
          <button onClick={onCancel} className={styles.closeBtn} disabled={isLoading}>&times;</button>
        </div>

        <p style={{ color: '#374151', fontSize: '0.9rem', marginBottom: '1.25rem' }}>{message}</p>

        <div className={styles.actions}>
          <button type="button" onClick={onCancel} className={styles.cancelBtn} disabled={isLoading}>
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`${styles.submitBtn} ${styles.dangerBtn}`}
            disabled={isLoading}
          >
            {isLoading ? 'Eliminando...' : 'Eliminar'}
          </button>
        </div>
      </div>
    </div>
  );
}
