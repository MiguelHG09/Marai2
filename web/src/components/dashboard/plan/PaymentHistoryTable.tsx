import { Colors } from '../../../constants/colors';
import { PaymentRecord } from '../../../types/dashboard.types';
import StatusBadge from '../badges/StatusBadge';
import styles from './PaymentHistoryTable.module.css';

interface PaymentHistoryTableProps {
  payments: PaymentRecord[];
}

export default function PaymentHistoryTable({ payments }: PaymentHistoryTableProps) {
  return (
    <div className={styles.tableCard} style={{ backgroundColor: Colors.white, boxShadow: `0 1px 8px ${Colors.shadow}` }}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.thLeft} style={{ color: Colors.textMutedWarm }}>
              Fecha
            </th>
            <th className={styles.thLeft} style={{ color: Colors.textMutedWarm }}>
              Concepto
            </th>
            <th className={styles.thRight} style={{ color: Colors.textMutedWarm }}>
              Monto
            </th>
            <th className={styles.thLeft} style={{ color: Colors.textMutedWarm }}>
              Estado
            </th>
            <th className={styles.thRight} style={{ color: Colors.textMutedWarm }}>
              Factura
            </th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id} className={styles.row} style={{ borderColor: Colors.divider }}>
              <td className={styles.td} style={{ color: Colors.textDarkWarm }}>
                {payment.fecha}
              </td>
              <td className={styles.td} style={{ color: Colors.textDarkWarm }}>
                {payment.concepto}
              </td>
              <td className={styles.tdRight} style={{ color: Colors.textDarkWarm }}>
                {payment.monto}
              </td>
              <td className={styles.td}>
                <StatusBadge status="pagado" />
              </td>
              <td className={styles.tdRight}>
                <button type="button" className={styles.downloadLink} style={{ color: Colors.plusDark }}>
                  Descargar PDF
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
