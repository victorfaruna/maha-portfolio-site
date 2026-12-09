import { requireAdminSession } from '@/lib/admin-session';
import { readHomeContent } from '@/lib/home-storage';
import { DashboardPageHeader } from '../_components/DashboardPageHeader';
import styles from '../dashboard.module.css';
import { HomeEditor } from './HomeEditor';

export default async function DashboardHomePage() {
  await requireAdminSession();
  const content = await readHomeContent().catch(() => null);
  return (
    <main>
      <DashboardPageHeader
        eyebrow="Website pages"
        title="Home"
        description="Edit the copy, links, images, and videos shown on the public homepage."
        action={{ href: '/', label: 'View live page', newTab: true }}
      />
      {content ? <HomeEditor initial={content} /> : (
        <p role="alert" className={styles.errorNotice}>The saved homepage could not be loaded. Refresh the page to try again.</p>
      )}
    </main>
  );
}
