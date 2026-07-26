import { useState } from 'react';
import { Colors } from '../../constants/colors';
import DashboardShell from '../../components/dashboard/layout/DashboardShell';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import AlertBanner from '../../components/dashboard/AlertBanner';
import CatalogTable from '../../components/dashboard/catalog/CatalogTable';
import ActionButtons from '../../components/dashboard/actions/ActionButtons';
import AddServiceModal from '../../components/dashboard/modals/AddServiceModal';
import Button from '../../components/common/Button';
import { catalogServices } from '../../data/mockData';
import styles from './CatalogPage.module.css';

export default function CatalogPage() {
  const [services, setServices] = useState(catalogServices);
  const [showAddModal, setShowAddModal] = useState(false);

  function handleTogglePause(id: number) {
    setServices((current) =>
      current.map((s) => (s.id === id ? { ...s, estado: s.estado === 'activo' ? 'pausado' : 'activo' } : s))
    );
  }

  function handleDelete(id: number) {
    setServices((current) => current.filter((s) => s.id !== id));
  }

  return (
    <DashboardShell>
      <DashboardHeader
        title="Yoga Studio Central"
        planLabel="Premium"
        actions={
          <>
            <Button color="purple" variant="solid" size="sm" onClick={() => setShowAddModal(true)}>
              + Agregar servicio
            </Button>
            <Button color="purple" variant="outline" size="sm">
              Exportar catálogo
            </Button>
          </>
        }
      />

      <AlertBanner title="Categoría Clínica obligatoria en cada servicio">
        Sin esta etiqueta, el algoritmo de Marai{' '}
        <strong style={{ color: Colors.textDarkWarm }}>no recomendará tu servicio a ningún usuario</strong>.
        Asegúrate de asignarla al crear o editar cada servicio.
      </AlertBanner>

      <CatalogTable
        services={services}
        onEdit={() => setShowAddModal(true)}
        onTogglePause={handleTogglePause}
        onDelete={handleDelete}
      />

      <p className={styles.footerText} style={{ color: Colors.textMutedWarm }}>
        Mostrando {services.length} de {services.length} servicios
      </p>

      <ActionButtons onAddService={() => setShowAddModal(true)} />

      {showAddModal && <AddServiceModal onClose={() => setShowAddModal(false)} />}
    </DashboardShell>
  );
}
