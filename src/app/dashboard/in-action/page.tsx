import { requireAdminSession } from '@/lib/admin-session';
import { readInActionContent } from '@/lib/in-action-storage';
import { DashboardPageHeader } from '../_components/DashboardPageHeader';
import styles from '../dashboard.module.css';
import { InActionEditor } from './InActionEditor';

export default async function DashboardInActionPage() {
  await requireAdminSession();
  const content = await readInActionContent().catch(() => null);

  return (
    <main>
      <DashboardPageHeader eyebrow="Website pages" title="In Action" description="Edit the hero photo, page text, and gallery." action={{ href: '/in-action', label: 'View live page', newTab: true }} />
      {content ? <InActionEditor initial={content} /> : (
        <p role="alert" className={styles.errorNotice}>The saved In Action page could not be loaded. Refresh the page to try again.</p>
      )}
    </main>
  );
}
