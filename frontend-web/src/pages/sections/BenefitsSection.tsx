import { Colors } from '../../constants/colors';
import SectionHeading from '../../components/common/SectionHeading';
import FeatureCard from '../../components/common/FeatureCard';
import Button from '../../components/common/Button';
import MotorIcon from '../../components/common/icons/MotorIcon';
import ChartIcon from '../../components/common/icons/ChartIcon';
import ShieldCheckIcon from '../../components/common/icons/ShieldCheckIcon';
import styles from './BenefitsSection.module.css';

// Beneficios — reemplaza la sección de precios del Figma (mismo lenguaje visual que Features:
// SectionHeading + FeatureCard), contenido propuesto acorde al valor de Marai para partners.
export default function BenefitsSection() {
  return (
    <section id="beneficios" className={styles.section} style={{ backgroundColor: Colors.white }}>
      <SectionHeading
        title="Beneficios de estar con nosotros"
        subtitle="Marai conecta tu negocio de bienestar con las personas que más lo necesitan, justo en el momento adecuado."
      />

      <div className={styles.grid}>
        <FeatureCard
          color="teal"
          icon={<MotorIcon color={Colors.white} />}
          eyebrow="Alcance"
          title="Alcance en el momento clave"
          description="Tu servicio aparece exactamente cuando un colaborador más lo necesita, gracias al motor de recomendación contextual de Marai."
        />
        <FeatureCard
          color="amber"
          icon={<ChartIcon color={Colors.white} />}
          eyebrow="Crecimiento"
          title="Crecimiento medible"
          description="Cada clic, conversión e interacción queda registrada en tu dashboard, para que sepas exactamente qué está funcionando."
        />
        <FeatureCard
          color="purple"
          icon={<ShieldCheckIcon color={Colors.white} />}
          eyebrow="Confianza"
          title="Red de confianza"
          description="Formas parte de una red curada de negocios de bienestar validados, lo que genera confianza inmediata con los usuarios."
        />
      </div>

      <Button to="/registro" color="purple" variant="solid" size="lg">
        Registrar mi negocio
      </Button>
    </section>
  );
}
