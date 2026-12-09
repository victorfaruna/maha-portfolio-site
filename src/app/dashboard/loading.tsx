import styles from './dashboard.module.css';

export default function DashboardLoading() {
  return <div role="status" className={styles.panel}><p className={styles.emptyState}>Loading your workspace...</p></div>;
}
