import { Colors } from '../../constants/colors';
import Button from '../../components/common/Button';
import CheckIcon from '../../components/common/icons/CheckIcon';
import PlayIcon from '../../components/common/icons/PlayIcon';
import styles from './HeroSection.module.css';

const CHECKS = ['Configuración en 5 min', 'Plan gratuito disponible', 'Sin comisiones ocultas'];

function scrollToBenefits() {
  document.getElementById('beneficios')?.scrollIntoView({ behavior: 'smooth' });
}

// Hero — Figma nodo 21:12
export default function HeroSection() {
  return (
    <section className={styles.section} style={{ backgroundColor: Colors.plusLight }}>
      <div className={styles.copy}>
        <span
          className={styles.pill}
          style={{ backgroundColor: Colors.white, borderColor: Colors.borderWarm, color: Colors.plusDark }}
        >
          <span className={styles.pillDot} style={{ backgroundColor: Colors.primaryDark }} />
          Red de bienestar para empresas
        </span>

        <h1 className={styles.headline} style={{ color: Colors.textDarkWarm }}>
          Llega a usuarios que necesitan lo que ofreces
        </h1>

        <p className={styles.subtitle} style={{ color: Colors.textMutedWarm }}>
          Conecta tu negocio de bienestar con miles de colaboradores que buscan exactamente lo que
          tú ofreces — en el momento en que más lo necesitan.
        </p>

        <div className={styles.ctaRow}>
          <Button to="/registro" color="purple" variant="solid" size="lg">
            Registrar mi negocio
          </Button>
          <Button color="purple" variant="outline" size="lg" onClick={scrollToBenefits}>
            Ver beneficios
          </Button>
        </div>

        <div className={styles.checksRow}>
          {CHECKS.map((label) => (
            <div key={label} className={styles.checkItem}>
              <span className={styles.checkBadge} style={{ backgroundColor: Colors.featureTealBg }}>
                <CheckIcon color={Colors.primaryDark} />
              </span>
              <span className={styles.checkLabel} style={{ color: Colors.textBodyWarm }}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.cards}>
        <div className={styles.card} style={{ backgroundColor: Colors.white, borderColor: Colors.borderWarm }}>
          <span className={styles.cardIconBox} style={{ backgroundColor: Colors.featureTealBg }}>
            <PlayIcon color={Colors.primaryDark} />
          </span>
          <div className={styles.cardTextGroup}>
            <p className={styles.cardLabel} style={{ color: Colors.textMutedWarm }}>
              Recomendación activa hoy
            </p>
            <p className={styles.cardValue} style={{ color: Colors.textDarkWarm }}>
              Yoga Studio Central
            </p>
          </div>
          <span className={styles.cardPill} style={{ backgroundColor: Colors.featureTealBg, color: Colors.primaryDark }}>
            +12 clics
          </span>
        </div>

        <div
          className={`${styles.card} ${styles.metricsCard}`}
          style={{ backgroundColor: Colors.partnerLight, borderColor: Colors.featureAmberBorder }}
        >
          <p className={styles.metricsLabel} style={{ color: Colors.textMutedWarm }}>
            Métricas esta semana
          </p>
          <div className={styles.metricsRow}>
            <div className={styles.metricStat}>
              <span className={styles.metricNumber} style={{ color: Colors.textBodyWarm }}>
                1,243
              </span>
              <span className={styles.metricLabel} style={{ color: Colors.textMutedWarm }}>
                Impresiones
              </span>
            </div>
            <div className={styles.metricStat}>
              <span className={styles.metricNumber} style={{ color: Colors.partner }}>
                8.4%
              </span>
              <span className={styles.metricLabel} style={{ color: Colors.textMutedWarm }}>
                CTR
              </span>
            </div>
            <div className={styles.metricStat}>
              <span className={styles.metricNumber} style={{ color: Colors.primaryDark }}>
                23
              </span>
              <span className={styles.metricLabel} style={{ color: Colors.textMutedWarm }}>
                Conversiones
              </span>
            </div>
          </div>
        </div>

        <div
          className={`${styles.card} ${styles.statusCard}`}
          style={{ backgroundColor: Colors.white, borderColor: Colors.borderWarm }}
        >
          <div className={styles.statusLeft}>
            <span className={styles.statusDot} style={{ backgroundColor: Colors.primaryDark }} />
            <span className={styles.statusTitle} style={{ color: Colors.textDarkWarm }}>
              Motor IA activo
            </span>
          </div>
          <span className={styles.statusSubtitle} style={{ color: Colors.textMutedWarm }}>
            Matching contextual en tiempo real
          </span>
        </div>
      </div>
    </section>
  );
}
