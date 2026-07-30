import { ReactNode } from 'react';
import { Colors } from '../../../constants/colors';
import Sidebar from './Sidebar';
import styles from './DashboardShell.module.css';

interface DashboardShellProps {
  children: ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  return (
    <div className={styles.page} style={{ backgroundColor: Colors.background }}>
      <Sidebar />
      <main className={styles.content}>{children}</main>
    </div>
  );
}
