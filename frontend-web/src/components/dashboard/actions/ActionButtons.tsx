import { Colors } from '../../../constants/colors';
import WarningIcon from '../../common/icons/WarningIcon';
import Button from '../../common/Button';
import styles from './ActionButtons.module.css';

interface ActionButtonsProps {
  onAddService?: () => void;
  onEditService?: () => void;
  onConfigureBudget?: () => void;
}

export default function ActionButtons({ onAddService, onEditService, onConfigureBudget }: ActionButtonsProps) {
  return (
    <div className={styles.panel} style={{ backgroundColor: Colors.plusPastel, border: `1px solid ${Colors.plusLight}` }}>
      <div className={styles.message}>
        <WarningIcon color={Colors.partner} size={16} />
        <p style={{ color: Colors.textSecondary }}>
          <strong style={{ color: Colors.plusDark }}>Gestión de catálogo</strong>
          <br />
          Categoría clínica obligatoria al crear — sin esto no aparece en recomendaciones.
        </p>
      </div>

      <div className={styles.actions}>
        <Button color="purple" variant="solid" size="sm" onClick={onAddService}>
          + Agregar servicio
        </Button>
        <Button color="purple" variant="outline" size="sm" onClick={onEditService}>
          Editar servicio
        </Button>
        <Button color="purple" variant="outline" size="sm" onClick={onConfigureBudget}>
          Configurar presupuesto
        </Button>
      </div>
    </div>
  );
}
