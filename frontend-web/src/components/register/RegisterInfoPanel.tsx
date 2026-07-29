import Logo from '../common/Logo';
import CheckIcon from '../../components/common/icons/CheckIcon';
import { Colors } from '../../constants/colors';
import styles from './RegisterInfoPanel.module.css';

const benefits = [
  {
    title: 'Motor IA de recomendación',
    description:
      'Aparece frente al usuario correcto en el momento preciso según su estado emocional.',
  },
  {
    title: 'Dashboard de métricas en tiempo real',
    description:
      'Visualiza impresiones, clics y conversiones con datos claros y exportables.',
  },
  {
    title: 'Plan gratuito disponible',
    description:
      'Empieza sin costo. Escala a Premium cuando estés listo para mayor visibilidad.',
  },
];

export default function RegisterInfoPanel() {
  return (
    <aside className={styles.panel}>
      <div className={styles.content}>
        <div className={styles.brand}>
          <Logo size="footer" />
        </div>

        <div className={styles.introduction}>
          <h1 className={styles.title}>Únete a Marai</h1>

          <p className={styles.description}>
            Conecta tu servicio de bienestar con miles de colaboradores que lo
            necesitan hoy.
          </p>
        </div>

        <div className={styles.benefits}>
          {benefits.map((benefit) => (
            <article className={styles.benefit} key={benefit.title}>
              <div
                className={styles.check}
                style={{ backgroundColor: Colors.primaryDark }}
              >
                <CheckIcon color={Colors.white} size={15} />
              </div>

              <div>
                <h2 className={styles.benefitTitle}>{benefit.title}</h2>
                <p className={styles.benefitDescription}>
                  {benefit.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className={styles.welcomeCard}>
          <div className={styles.mascot} aria-hidden="true">
            🐹
          </div>

          <div>
            <h2 className={styles.welcomeTitle}>¡Bienvenido a la familia!</h2>
            <p className={styles.welcomeText}>
              Más de 500 partners ya confían en Marai para crecer.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}