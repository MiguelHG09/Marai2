import { useEffect, useState } from 'react';
import { Colors } from '../../constants/colors';
import DashboardShell from '../../components/dashboard/layout/DashboardShell';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import TextField from '../../components/dashboard/forms/TextField';
import Button from '../../components/common/Button';
import { businessInfoService, type BusinessInfo } from '../../services/businessInfoService';
import styles from './BusinessInfoPage.module.css';

const APPROVAL_LABELS: Record<string, string> = {
  approved: 'Aprobado',
  pending: 'Pendiente de aprobación',
  rejected: 'Rechazado',
  suspended: 'Suspendido'
};

// Página "Info de Negocio" del portal de partner: muestra y edita el perfil comercial (nombre, categoría, dirección, tier y estado de aprobación).
export default function BusinessInfoPage() {
  const [info, setInfo] = useState<BusinessInfo | null>(null);
  const [commercialName, setCommercialName] = useState('');
  const [businessCategory, setBusinessCategory] = useState('');
  const [direccion, setDireccion] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Carga el perfil del negocio del partner autenticado (GET /api/v1/partner/negocio).
    async function loadInfo() {
      setLoading(true);
      setError(null);
      try {
        const data = await businessInfoService.getBusinessInfo();
        setInfo(data);
        setCommercialName(data.commercial_name);
        setBusinessCategory(data.business_category);
        setDireccion(data.direccion ?? '');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar la información del negocio.');
      } finally {
        setLoading(false);
      }
    }

    loadInfo();
  }, []);

  // Envía los campos editados al backend (PUT /api/v1/partner/negocio) y refresca el perfil mostrado.
  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const updated = await businessInfoService.updateBusinessInfo({
        commercial_name: commercialName,
        business_category: businessCategory,
        direccion
      });
      setInfo(updated);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar los cambios.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell>
      <DashboardHeader title="Info de Negocio" planLabel="Datos visibles para tus clientes" />

      {error && (
        <p className={styles.footerText} style={{ color: Colors.danger }}>
          {error}
        </p>
      )}

      {loading || !info ? (
        <p className={styles.footerText} style={{ color: Colors.textMutedWarm }}>
          Cargando información del negocio...
        </p>
      ) : (
        <div className={styles.card} style={{ backgroundColor: Colors.white, boxShadow: `0 1px 8px ${Colors.shadow}` }}>
          <div className={styles.badgesRow}>
            <span className={styles.badge} style={{ backgroundColor: Colors.plusLight, color: Colors.plusDark }}>
              {info.partner_tier}
            </span>
            <span className={styles.badge} style={{ backgroundColor: Colors.successLight, color: Colors.success }}>
              {APPROVAL_LABELS[info.approval_status] ?? info.approval_status}
            </span>
            {info.created_at && (
              <span className={styles.memberSince} style={{ color: Colors.textMutedWarm }}>
                Miembro desde {new Date(info.created_at).toLocaleDateString('es-HN')}
              </span>
            )}
          </div>

          <TextField
            id="commercial-name"
            label="Nombre comercial"
            value={commercialName}
            onChange={setCommercialName}
            placeholder="Nombre de tu negocio"
          />

          <TextField
            id="business-category"
            label="Categoría del negocio"
            value={businessCategory}
            onChange={setBusinessCategory}
            placeholder="Ej: Wellness, Gimnasio, Nutrición"
          />

          <TextField
            id="direccion"
            label="Dirección"
            value={direccion}
            onChange={setDireccion}
            placeholder="Dirección física del negocio"
          />

          <div className={styles.actions}>
            {saved && (
              <span className={styles.savedText} style={{ color: Colors.success }}>
                Cambios guardados
              </span>
            )}
            <Button color="purple" variant="solid" size="sm" onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
