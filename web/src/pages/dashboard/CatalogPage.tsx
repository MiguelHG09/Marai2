import { useEffect, useState } from 'react';
import { Colors } from '../../constants/colors';
import DashboardShell from '../../components/dashboard/layout/DashboardShell';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import CatalogTable from '../../components/dashboard/catalog/CatalogTable';
import AddServiceModal, { type ServiceFormValues } from '../../components/dashboard/modals/AddServiceModal';
import Button from '../../components/common/Button';
import {
  partnerCatalogService,
  toCatalogService,
  toFormValues,
  type PartnerServiceRow
} from '../../services/partnerCatalogService';
import styles from './CatalogPage.module.css';

// Página "Catálogo" del portal de partner: lista los servicios del negocio y permite crear, editar y pausar/activar cada uno.
export default function CatalogPage() {
  const [rows, setRows] = useState<PartnerServiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Trae la lista de servicios del partner autenticado.
  async function loadServices() {
    setLoading(true);
    setError(null);
    try {
      const data = await partnerCatalogService.listServices();
      setRows(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar el catálogo.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  // Abre el modal en modo "crear servicio nuevo".
  function handleAddClick() {
    setEditingId(null);
    setShowModal(true);
  }

  // Abre el modal en modo "editar" precargado con el servicio seleccionado.
  function handleEdit(id: number) {
    setEditingId(id);
    setShowModal(true);
  }

  // Guarda el formulario del modal: crea el servicio si no hay editingId, o actualiza el existente.
  async function handleSave(form: ServiceFormValues) {
    setSaving(true);
    setError(null);
    try {
      if (editingId != null) {
        const updated = await partnerCatalogService.updateService(editingId, form);
        setRows((current) => current.map((row) => (row.id === updated.id ? updated : row)));
      } else {
        const created = await partnerCatalogService.createService(form);
        setRows((current) => [created, ...current]);
      }
      setShowModal(false);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar el servicio.');
    } finally {
      setSaving(false);
    }
  }

  // Pausa/activa un servicio con actualización optimista en la UI; si falla la llamada, revierte el estado.
  async function handleTogglePause(id: number) {
    const row = rows.find((r) => r.id === id);
    if (!row) return;

    const nextIsActive = !row.is_active;
    setRows((current) => current.map((r) => (r.id === id ? { ...r, is_active: nextIsActive } : r)));

    try {
      await partnerCatalogService.setActive(id, nextIsActive);
    } catch (err) {
      setRows((current) => current.map((r) => (r.id === id ? { ...r, is_active: row.is_active } : r)));
      setError(err instanceof Error ? err.message : 'Error al actualizar el estado del servicio.');
    }
  }

  const editingValues = editingId != null ? rows.find((r) => r.id === editingId) : undefined;
  const services = rows.map(toCatalogService);

  return (
    <DashboardShell>
      <DashboardHeader
        title="Yoga Studio Central"
        planLabel="Premium"
        actions={
          <>
            <Button color="purple" variant="solid" size="sm" onClick={handleAddClick}>
              + Agregar servicio
            </Button>
            <Button color="purple" variant="outline" size="sm">
              Exportar catálogo
            </Button>
            <Button color="purple" variant="outline" size="sm" /*onClick={onConfigureBudget}*/>
              Configurar presupuesto
            </Button>
          </>
        }
      />

      {error && (
        <p className={styles.footerText} style={{ color: Colors.danger }}>
          {error}
        </p>
      )}

      {loading ? (
        <p className={styles.footerText} style={{ color: Colors.textMutedWarm }}>
          Cargando catálogo...
        </p>
      ) : (
        <>
          <CatalogTable services={services} onEdit={handleEdit} onTogglePause={handleTogglePause} />

          <p className={styles.footerText} style={{ color: Colors.textMutedWarm }}>
            Mostrando {services.length} de {services.length} servicios
          </p>
        </>
      )}

      {showModal && (
        <AddServiceModal
          onClose={() => {
            setShowModal(false);
            setEditingId(null);
          }}
          onSave={handleSave}
          initialValues={editingValues ? toFormValues(editingValues) : undefined}
          saving={saving}
        />
      )}
    </DashboardShell>
  );
}
