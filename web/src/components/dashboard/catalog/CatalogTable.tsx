import { Colors } from '../../../constants/colors';
import { CatalogService } from '../../../types/dashboard.types';
import CategoryTag from '../badges/CategoryTag';
import StatusBadge from '../badges/StatusBadge';
import Button from '../../common/Button';
import styles from './CatalogTable.module.css';

interface CatalogTableProps {
  services: CatalogService[];
  onEdit?: (id: number) => void;
  onTogglePause?: (id: number) => void;
  onDelete?: (id: number) => void;
}

export default function CatalogTable({ services, onEdit, onTogglePause, onDelete }: CatalogTableProps) {
  return (
    <div className={styles.tableCard} style={{ backgroundColor: Colors.white, boxShadow: `0 1px 8px ${Colors.shadow}` }}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.thLeft} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              Servicio
            </th>
            <th className={styles.thLeft} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              Categoría Clínica
            </th>
            <th className={styles.thLeft} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              Estado
            </th>
            <th className={styles.thRight} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              Duración estimada
            </th>
            <th className={styles.thRight} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              Precio
            </th>
            <th className={styles.thLeft} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              URL / Dirección
            </th>
            <th className={styles.thRight} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {services.map((service) => (
            <tr key={service.id} className={styles.row} style={{ borderColor: Colors.divider }}>
              <td className={styles.tdServicio}>
                <div className={styles.nombre} style={{ color: Colors.textDarkWarm }}>
                  {service.nombre}
                </div>
                <div className={styles.detalle} style={{ color: Colors.textMutedWarm }}>
                  {service.descripcion}
                </div>
              </td>
              <td className={styles.td}>
                <CategoryTag categoria={service.categoria} />
              </td>
              <td className={styles.td}>
                <StatusBadge status={service.estado} />
              </td>
              <td className={styles.tdRight} style={{ color: Colors.textDarkWarm }}>
                {service.duracionMin ? `${service.duracionMin} min` : '—'}
              </td>
              <td className={styles.tdRight} style={{ color: Colors.textDarkWarm }}>
                {service.precio}
              </td>
              <td className={styles.tdUrl} style={{ color: Colors.textBodyWarm }}>
                {service.url || '—'}
              </td>
              <td className={styles.tdRight}>
                <div className={styles.actions}>
                  <Button color="purple" variant="outline" size="sm" onClick={() => onEdit?.(service.id)}>
                    Editar
                  </Button>

                  {service.estado === 'activo' && (
                    <button
                      type="button"
                      className={styles.linkAction}
                      style={{ color: Colors.textMutedWarm }}
                      onClick={() => onTogglePause?.(service.id)}
                    >
                      Pausar
                    </button>
                  )}

                  {service.estado === 'pausado' && (
                    <button
                      type="button"
                      className={styles.linkAction}
                      style={{ color: Colors.primaryDark }}
                      onClick={() => onTogglePause?.(service.id)}
                    >
                      Activar
                    </button>
                  )}

                  {service.estado === 'borrador' && (
                    <button
                      type="button"
                      className={styles.linkAction}
                      style={{ color: Colors.danger }}
                      onClick={() => onDelete?.(service.id)}
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
