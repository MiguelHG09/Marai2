import styles from './ProgressBar.module.css';

interface ProgressBarProps {
  percent: number;
  color: string;
  trackColor: string;
}

export default function ProgressBar({ percent, color, trackColor }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <div className={styles.track} style={{ backgroundColor: trackColor }}>
      <div className={styles.fill} style={{ width: `${clamped}%`, backgroundColor: color }} />
    </div>
  );
}
