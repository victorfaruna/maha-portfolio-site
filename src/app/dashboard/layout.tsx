'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { DashboardSidebar } from './_components/DashboardSidebar';
import { getDashboardBreadcrumb } from './navigation';
import styles from './dashboard.module.css';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === '/dashboard/login') {
    return <div className={styles.dashboard}>{children}</div>;
  }

  return (
    <div className={`${styles.dashboard} ${styles.shell}`}>
      <DashboardSidebar />
      <div className={styles.workspace}>
        <header className={styles.workspaceHeader}>
          <p className={styles.breadcrumb}>Workspace <span>/</span> <strong>{getDashboardBreadcrumb(pathname)}</strong></p>
          <Link href="/" target="_blank" rel="noopener noreferrer" className={styles.websiteLink}>View website</Link>
        </header>
        <div className={styles.workspaceBody}>{children}</div>
        <footer className={styles.workspaceFooter}><span>Maha Jouini</span><span>Content management</span></footer>
      </div>
    </div>
  );
}
