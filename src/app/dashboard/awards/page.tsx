import { requireAdminSession } from '@/lib/admin-session';
import { readAwardsContent } from '@/lib/awards-storage';
import { DashboardPageHeader } from '../_components/DashboardPageHeader';
import styles from '../dashboard.module.css';
import { AwardsEditor } from './AwardsEditor';

export default async function DashboardAwardsPage() {
  await requireAdminSession();
  const content = await readAwardsContent().catch(() => null);
  return (
    <main>
      <DashboardPageHeader eyebrow="Website pages" title="Awards & Fellowships" description="Edit the featured award, recognition entries, fellowship programmes, photos, and source links shown on the public page." action={{ href: '/awards', label: 'View live page', newTab: true }} />
      {content ? <AwardsEditor initial={content} /> : (
        <p role="alert" className={styles.errorNotice}>The saved Awards & Fellowships page could not be loaded. Refresh the page to try again.</p>
      )}
    </main>
  );
}
