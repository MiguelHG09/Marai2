import React, { useState, useEffect } from 'react';
import styles from './Modal.module.css';
import { healthService, Disease, Disability } from '../../../services/healthService';
import { useAuth } from '../../../context/AuthContext';

interface DiseaseDraft {
  name: string;
  severityWeight: string;
  description: string;
  originalRecord?: Disease | Disability | null;
}

interface DiseaseModalProps {
  isOpen: boolean;
  type: 'disease' | 'disability';
  onClose: () => void;
  onSuccess: (newRecord: any) => void;
  recordToEdit?: Disease | Disability | null;
  draftKey?: string;
}

export default function DiseaseModal({ isOpen, type, onClose, onSuccess, recordToEdit, draftKey }: DiseaseModalProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [severityWeight, setSeverityWeight] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      const raw = draftKey ? sessionStorage.getItem(draftKey) : null;
      const draft: Partial<DiseaseDraft> | null = raw ? JSON.parse(raw) : null;

      if (draft) {
        setName(draft.name || '');
        setSeverityWeight(draft.severityWeight || '');
        setDescription(draft.description || '');
      } else if (recordToEdit) {
        setName(recordToEdit.name || '');
        setSeverityWeight(recordToEdit.severity_weight != null ? String(recordToEdit.severity_weight) : '');
        setDescription(recordToEdit.description || '');
      } else {
        setName('');
        setSeverityWeight('');
        setDescription('');
      }
      setError('');
    }
  }, [isOpen, recordToEdit, draftKey]);

  if (!isOpen) return null;

  const entityLabel = type === 'disease' ? 'Patología' : 'Discapacidad';
  const isEditMode = !!recordToEdit;

  const persistDraft = (updates: Partial<DiseaseDraft>) => {
    if (!draftKey) return;
    const nextDraft: DiseaseDraft = {
      name: updates.name ?? name,
      severityWeight: updates.severityWeight ?? severityWeight,
      description: updates.description ?? description,
      originalRecord: recordToEdit || null,
    };
    sessionStorage.setItem(draftKey, JSON.stringify(nextDraft));
  };

  const handleCancel = () => {
    if (draftKey) sessionStorage.removeItem(draftKey);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || severityWeight.trim() === '') return;

    const weightValue = Number(severityWeight);
    if (Number.isNaN(weightValue) || weightValue < 0) {
      setError('El peso de severidad debe ser un número válido mayor o igual a 0.');
      return;
    }

    if (!user) {
      setError('No se pudo identificar al administrador. Vuelve a iniciar sesión.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const payload = {
        name: name.trim(),
        severity_weight: weightValue,
        description: description.trim() || undefined,
      };

      let data;
      if (recordToEdit) {
        data = type === 'disease'
          ? await healthService.updateDisease(recordToEdit.id, payload, user.id, recordToEdit)
          : await healthService.updateDisability(recordToEdit.id, payload, user.id, recordToEdit);
      } else {
        data = type === 'disease'
          ? await healthService.addDisease(payload, user.id)
          : await healthService.addDisability(payload, user.id);
      }

      if (data && data.length > 0) {
        if (draftKey) sessionStorage.removeItem(draftKey);
        onSuccess(data[0]);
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
          <h3>{isEditMode ? `Editar ${entityLabel}` : `Nueva ${entityLabel}`}</h3>
          <button onClick={handleCancel} className={styles.closeBtn}>&times;</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Nombre de la {entityLabel} *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); persistDraft({ name: e.target.value }); }}
              placeholder={type === 'disease' ? 'Ej. Hipertensión Arterial' : 'Ej. Ceguera parcial'}
              required
              disabled={isLoading}
            />
          </div>

          <div className={styles.field}>
            <label>Peso de Severidad (IA) *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={severityWeight}
              onChange={(e) => { setSeverityWeight(e.target.value); persistDraft({ severityWeight: e.target.value }); }}
              placeholder="Ej. 5.5 (escala 0-10)"
              required
              disabled={isLoading}
            />
          </div>

          <div className={styles.field}>
            <label>Descripción (opcional)</label>
            <textarea
              value={description}
              onChange={(e) => { setDescription(e.target.value); persistDraft({ description: e.target.value }); }}
              placeholder="Detalles clínicos relevantes..."
              rows={3}
              disabled={isLoading}
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.actions}>
            <button type="button" onClick={handleCancel} className={styles.cancelBtn} disabled={isLoading}>
              Cancelar
            </button>
            <button type="submit" className={styles.submitBtn} disabled={isLoading}>
              {isLoading ? 'Guardando...' : isEditMode ? 'Guardar Cambios' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
