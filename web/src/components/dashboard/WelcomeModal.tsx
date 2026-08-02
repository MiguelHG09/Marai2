import React, { useState } from 'react';
import styles from './WelcomeModal.module.css';

interface WelcomeModalProps {
  onClose: () => void;
  adminName?: string;
  pendingPartnersCount?: number | null;
}

export default function WelcomeModal({ 
  onClose, 
  adminName = 'Super Admin',
  pendingPartnersCount = null
}: WelcomeModalProps) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.iconContainer}>
          👋
        </div>
        <h2 className={styles.title}>¡Bienvenido de vuelta, {adminName}!</h2>
        <p className={styles.message}>
          El sistema está operando con normalidad. Tienes <span className={styles.highlight}>
            {pendingPartnersCount !== null ? pendingPartnersCount : '...'} solicitudes de Partners
          </span> pendientes de revisión hoy.
        </p>
        <button className={styles.button} onClick={onClose}>
          Ir al Dashboard
        </button>
      </div>
    </div>
  );
}
