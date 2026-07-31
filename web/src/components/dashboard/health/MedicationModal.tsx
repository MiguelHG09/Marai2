import React, { useState, useEffect } from 'react';
import styles from './Modal.module.css';
import { healthService, Medication } from '../../../services/healthService';
import { useAuth } from '../../../context/AuthContext';

interface MedicationDraft {
  name: string;
  medicationType: string;
  impactWeight: string;
  originalRecord?: Medication | null;
}

interface MedicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newMed: any) => void;
  recordToEdit?: Medication | null;
  draftKey?: string;
}

export default function MedicationModal({ isOpen, onClose, onSuccess, recordToEdit, draftKey }: MedicationModalProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [medicationType, setMedicationType] = useState('');
  const [impactWeight, setImpactWeight] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      const raw = draftKey ? sessionStorage.getItem(draftKey) : null;
      const draft: Partial<MedicationDraft> | null = raw ? JSON.parse(raw) : null;

      if (draft) {
        setName(draft.name || '');
        setMedicationType(draft.medicationType || '');
        setImpactWeight(draft.impactWeight || '');
      } else if (recordToEdit) {
        setName(recordToEdit.name || '');
        setMedicationType(recordToEdit.medication_type || '');
        setImpactWeight(recordToEdit.impact_weight != null ? String(recordToEdit.impact_weight) : '');
      } else {
        setName('');
        setMedicationType('');
        setImpactWeight('');
      }
      setError('');
    }
  }, [isOpen, recordToEdit, draftKey]);

  if (!isOpen) return null;

  const isEditMode = !!recordToEdit;

  const persistDraft = (updates: Partial<MedicationDraft>) => {
    if (!draftKey) return;
    const nextDraft: MedicationDraft = {
      name: updates.name ?? name,
      medicationType: updates.medicationType ?? medicationType,
      impactWeight: updates.impactWeight ?? impactWeight,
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
    if (!name.trim() || impactWeight.trim() === '') return;

    const weightValue = Number(impactWeight);
    if (Number.isNaN(weightValue) || weightValue < 0) {
      setError('El peso de impacto debe ser un número válido mayor o igual a 0.');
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
        medication_type: medicationType.trim() || undefined,
        impact_weight: weightValue,
      };

      const data = recordToEdit
        ? await healthService.updateMedication(recordToEdit.id, payload, user.id, recordToEdit)
        : await healthService.addMedication(payload, user.id);

      if (data && data.length > 0) {
        if (draftKey) sessionStorage.removeItem(draftKey);
        onSuccess(data[0]);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Error al guardar el medicamento');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>{isEditMode ? 'Editar Medicamento' : 'Nuevo Medicamento'}</h3>
          <button onClick={handleCancel} className={styles.closeBtn}>&times;</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Nombre del Medicamento *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); persistDraft({ name: e.target.value }); }}
              placeholder="Ej. Paracetamol"
              required
              disabled={isLoading}
            />
          </div>

          <div className={styles.field}>
            <label>Categoría / Familia (opcional)</label>
            <input
              type="text"
              value={medicationType}
              onChange={(e) => { setMedicationType(e.target.value); persistDraft({ medicationType: e.target.value }); }}
              placeholder="Ej. Analgésico, Antidepresivo..."
              disabled={isLoading}
            />
          </div>

          <div className={styles.field}>
            <label>Peso de Impacto (IA) *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={impactWeight}
              onChange={(e) => { setImpactWeight(e.target.value); persistDraft({ impactWeight: e.target.value }); }}
              placeholder="Ej. 3.2 (escala 0-10)"
              required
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
