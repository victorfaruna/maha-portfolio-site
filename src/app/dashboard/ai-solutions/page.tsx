import { requireAdminSession } from '@/lib/admin-session';
import { readAiSolutionsContent } from '@/lib/ai-solutions-storage';
import { DashboardPageHeader } from '../_components/DashboardPageHeader';
import styles from '../dashboard.module.css';
import { aiSolutionsOverviewAnchor } from '../navigation';
import { AiSolutionsEditor } from './AiSolutionsEditor';

export default async function DashboardAiSolutionsPage() {
  await requireAdminSession();
  const content = await readAiSolutionsContent().catch(() => null);
  return (
    <main id={aiSolutionsOverviewAnchor}>
      <DashboardPageHeader eyebrow="Website pages" title="AI Solutions" description="Edit the services, initiatives, In Action gallery, and copy shown on the public AI Solutions page." action={{ href: '/ai-solutions', label: 'View live page', newTab: true }} />
      {content ? <AiSolutionsEditor initial={content} /> : (
        <p role="alert" className={styles.errorNotice}>The saved AI Solutions page could not be loaded. Refresh the page to try again.</p>
      )}
    </main>
  );
}
