import { Colors } from '../../../constants/colors';
import { Service, ServiceCategory } from '../../../types/dashboard.types';
import { conversionsByService } from '../../../data/mockData';
import styles from './ServicesTable.module.css';

interface ServicesTableProps {
  services: Service[];
}

const CATEGORY_TOKENS: Record<ServiceCategory, { bg: string; text: string }> = {
  Ejercicio: { bg: Colors.featureTealBg, text: Colors.primaryDark },
  Mindfulness: { bg: Colors.plusLight, text: Colors.plusDark }
};

// Colorea el número de conversiones con el mismo color que su porción en el donut.
const conversionColor = (serviceId: number): string | undefined => {
  const match = conversionsByService.find((c) => c.id === serviceId);
  return match ? Colors[match.colorKey] : undefined;
};

export default function ServicesTable({ services }: ServicesTableProps) {
  return (
    <div className={styles.tableCard} style={{ backgroundColor: Colors.white, boxShadow: `0 1px 8px ${Colors.shadow}` }}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.thLeft} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              Servicio
            </th>
            <th className={styles.thLeft} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              Categoría
            </th>
            <th className={styles.thRight} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              Impresiones
            </th>
            <th className={styles.thRight} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              Clics
            </th>
            <th className={styles.thRight} style={{ backgroundColor: Colors.partnerLight, color: Colors.partner }}>
              Conversiones
            </th>
          </tr>
        </thead>
        <tbody>
          {services.map((service) => {
            const tag = CATEGORY_TOKENS[service.categoria];
            return (
              <tr key={service.id} className={styles.row} style={{ borderColor: Colors.divider }}>
                <td className={styles.tdServicio} style={{ color: Colors.textDarkWarm }}>
                  {service.servicio}
                </td>
                <td className={styles.tdCategoria}>
                  <span className={styles.tag} style={{ backgroundColor: tag.bg, color: tag.text }}>
                    {service.categoria}
                  </span>
                </td>
                <td className={styles.tdRight} style={{ color: Colors.textDarkWarm }}>
                  {service.impresiones}
                </td>
                <td className={styles.tdRight} style={{ color: Colors.textDarkWarm }}>
                  {service.clics}
                </td>
                <td className={styles.tdRight} style={{ color: conversionColor(service.id), fontWeight: 700 }}>
                  {service.conversiones}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
