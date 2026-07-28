import RegisterInfoPanel from '../../components/register/RegisterInfoPanel';
import RegisterFormPanel from '../../components/register/RegisterFormPanel';
import styles from './BusinessRegisterSection.module.css';

export default function BusinessRegisterSection() {
  return (
    <section className={styles.registerSection}>
      <RegisterInfoPanel />
      <RegisterFormPanel />
    </section>
  );
}