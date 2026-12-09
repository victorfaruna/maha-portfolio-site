import { requireAdminSession } from '@/lib/admin-session';
import { readMediaLibrary } from '@/lib/media-storage';
import { DashboardPageHeader } from '../_components/DashboardPageHeader';
import { MediaLibrary } from './MediaLibrary';

export default async function DashboardMediaPage() {
  await requireAdminSession();
  const library = await readMediaLibrary().catch(() => null);
  return (
    <main>
      <DashboardPageHeader eyebrow="Site" title="Media library" description="Browse and reuse images uploaded to the dashboard." />
      <MediaLibrary library={library} />
    </main>
  );
}
