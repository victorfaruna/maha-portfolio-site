import { requireAdminSession } from '@/lib/admin-session';
import { readAboutContent } from '@/lib/about-storage';
import { DashboardPageHeader } from '../_components/DashboardPageHeader';
import styles from '../dashboard.module.css';
import { AboutEditor } from './AboutEditor';

export default async function DashboardAboutPage() {
  await requireAdminSession();
  const content = await readAboutContent().catch(() => null);
  return (
    <main>
      <DashboardPageHeader eyebrow="Website pages" title="About" description="Edit the biography, photos, journey timeline, quotes, and education shown on the public About page." action={{ href: '/about', label: 'View live page', newTab: true }} />
      {content ? <AboutEditor initial={content} /> : (
        <p role="alert" className={styles.errorNotice}>The saved About page could not be loaded. Refresh the page to try again.</p>
      )}
    </main>
  );
}
