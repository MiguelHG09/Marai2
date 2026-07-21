import { Colors } from '../../constants/colors';
import SectionHeading from '../../components/common/SectionHeading';
import FeatureCard from '../../components/common/FeatureCard';
import MotorIcon from '../../components/common/icons/MotorIcon';
import ChartIcon from '../../components/common/icons/ChartIcon';
import ShieldCheckIcon from '../../components/common/icons/ShieldCheckIcon';
import styles from './FeaturesSection.module.css';

// Features — Figma nodo 21:85
export default function FeaturesSection() {
  return (
    <section className={styles.section} style={{ backgroundColor: Colors.white }}>
      <SectionHeading
        title="Todo lo que necesitas para crecer con Marai"
        subtitle="Herramientas pensadas para que tu negocio de bienestar llegue a quien más lo necesita."
      />

      <div className={styles.grid}>
        <FeatureCard
          color="teal"
          icon={<MotorIcon color={Colors.white} />}
          eyebrow="Motor IA"
          title="Recomendación contextual según estado del usuario"
          description="El algoritmo de Marai detecta el nivel de estrés y estado emocional del colaborador y recomienda tu servicio en el momento preciso."
        />
        <FeatureCard
          color="amber"
          icon={<ChartIcon color={Colors.white} />}
          eyebrow="Métricas"
          title="Dashboard con impresiones, clics y conversiones"
          description="Visualiza en tiempo real cómo tu servicio está resonando con los usuarios. Datos claros, accionables y exportables en un solo lugar."
        />
        <FeatureCard
          color="purple"
          icon={<ShieldCheckIcon color={Colors.white} />}
          eyebrow="Planes"
          title="Freemium sin costo o Premium con prioridad alta"
          description="Empieza gratis con visibilidad básica o impulsa tu crecimiento con el plan Premium: mayor prioridad en el algoritmo y estadísticas avanzadas."
        />
      </div>
    </section>
  );
}
