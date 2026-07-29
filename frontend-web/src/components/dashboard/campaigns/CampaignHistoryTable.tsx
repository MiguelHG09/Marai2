import { Colors } from '../../../constants/colors';
import { CampaignHistoryItem } from '../../../types/dashboard.types';
import CategoryTag from '../badges/CategoryTag';
import StatusBadge from '../badges/StatusBadge';
import styles from './CampaignHistoryTable.module.css';

interface CampaignHistoryTableProps {
  items: CampaignHistoryItem[];
}

export default function CampaignHistoryTable({ items }: CampaignHistoryTableProps) {
  return (
    <div className={styles.tableCard} style={{ backgroundColor: Colors.white, boxShadow: `0 1px 8px ${Colors.shadow}` }}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.thLeft} style={{ color: Colors.textMutedWarm }}>
              Campaña
            </th>
            <th className={styles.thLeft} style={{ color: Colors.textMutedWarm }}>
              Categoría
            </th>
            <th className={styles.thLeft} style={{ color: Colors.textMutedWarm }}>
              Periodo
            </th>
            <th className={styles.thRight} style={{ color: Colors.textMutedWarm }}>
              Cupones
            </th>
            <th className={styles.thRight} style={{ color: Colors.textMutedWarm }}>
              Conversiones
            </th>
            <th className={styles.thLeft} style={{ color: Colors.textMutedWarm }}>
              Estado
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className={styles.row} style={{ borderColor: Colors.divider }}>
              <td className={styles.td} style={{ color: Colors.textDarkWarm, fontWeight: 600 }}>
                {item.nombre}
              </td>
              <td className={styles.td}>
                <CategoryTag categoria={item.categoria} />
              </td>
              <td className={styles.td} style={{ color: Colors.textMutedWarm }}>
                {item.periodo}
              </td>
              <td className={styles.tdRight} style={{ color: Colors.textDarkWarm }}>
                {item.cuponesUsados}/{item.cuponesTotales}
              </td>
              <td className={styles.tdRight} style={{ color: Colors.primaryDark, fontWeight: 700 }}>
                {item.conversiones}
              </td>
              <td className={styles.td}>
                <StatusBadge status="finalizada" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
