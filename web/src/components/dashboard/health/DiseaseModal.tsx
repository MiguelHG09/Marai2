import React, { useState } from 'react';
import styles from './Modal.module.css';
import { healthService } from '../../../services/healthService';

interface DiseaseModalProps {
  isOpen: boolean;
  type: 'disease' | 'disability';
  onClose: () => void;
  onSuccess: (newRecord: any) => void;
}

export default function DiseaseModal({ isOpen, type, onClose, onSuccess }: DiseaseModalProps) {
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const data = type === 'disease' 
        ? await healthService.addDisease({ name: name.trim() })
        : await healthService.addDisability({ name: name.trim() });
        
      if (data && data.length > 0) {
        onSuccess(data[0]);
        setName('');
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Error al guardar la patología');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>{type === 'disease' ? 'Nueva Patología' : 'Nueva Discapacidad'}</h3>
          <button onClick={onClose} className={styles.closeBtn}>&times;</button>
        </div>
        
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Nombre de la {type === 'disease' ? 'Patología' : 'Discapacidad'} *</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={type === 'disease' ? 'Ej. Hipertensión Arterial' : 'Ej. Ceguera parcial'}
              required
              disabled={isLoading}
            />
          </div>
          
          {error && <div className={styles.error}>{error}</div>}
          
          <div className={styles.actions}>
            <button type="button" onClick={onClose} className={styles.cancelBtn} disabled={isLoading}>
              Cancelar
            </button>
            <button type="submit" className={styles.submitBtn} disabled={isLoading}>
              {isLoading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
