import { ReactNode } from 'react';
import { Colors } from '../../constants/colors';
import WarningIcon from '../common/icons/WarningIcon';
import styles from './AlertBanner.module.css';

interface AlertBannerProps {
  title: string;
  children: ReactNode;
}

export default function AlertBanner({ title, children }: AlertBannerProps) {
  return (
    <div className={styles.banner} style={{ backgroundColor: Colors.partnerLight }}>
      <WarningIcon color={Colors.partner} size={18} />
      <div className={styles.text}>
        <p className={styles.title} style={{ color: Colors.textDarkWarm }}>
          {title}
        </p>
        <p className={styles.description} style={{ color: Colors.textBodyWarm }}>
          {children}
        </p>
      </div>
    </div>
  );
}
