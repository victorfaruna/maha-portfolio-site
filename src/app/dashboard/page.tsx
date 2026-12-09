import Link from 'next/link';
import { getDashboardOverview } from '@/lib/dashboard-overview';
import { DashboardPageHeader } from './_components/DashboardPageHeader';
import { dashboardPages } from './navigation';
import styles from './dashboard.module.css';

export const dynamic = 'force-dynamic';

const collections = [
  { key: 'publications', title: 'Research & publications', description: 'Policy briefs, academic papers, and perspectives.', href: '/dashboard/publications' },
  { key: 'videos', title: 'Watch & listen', description: 'Recorded talks, interviews, and video conversations.', href: '/dashboard/speaking/videos' },
  { key: 'press', title: 'Press & media', description: 'Media features, keynotes, podcasts, and Arabic coverage.', href: '/dashboard/speaking/press' },
  { key: 'testimonials', title: 'Testimonials', description: 'Approved feedback, private drafts, and display order.', href: '/dashboard/speaking/testimonials' },
] as const;

export default async function DashboardRootPage() {
  const data = await getDashboardOverview();
  const unavailable = collections.some(({ key }) => data[key] === null) || data.recentPublications === null;

  return (
    <main>
      <DashboardPageHeader eyebrow="Website overview" title="Welcome back, Maha." description="A clear view of your content. Manage your work and keep your website up to date." action={{ href: '/dashboard/publications/new', label: 'New publication' }} />
      {unavailable && <p role="status" className={styles.notice}>Some content could not be loaded. Unavailable totals are labelled below; you can still open each collection.</p>}
      <div className={styles.summaryGrid}>
        {collections.map((collection) => (
          <section key={collection.key} className={styles.summaryCard}>
            <h2 className={styles.summaryLabel}>{collection.title}</h2>
            <p className={styles.summaryNumber} aria-label={data[collection.key] === null ? 'Total unavailable' : `${data[collection.key]} entries`}>{data[collection.key] ?? '—'}</p>
            <Link href={collection.href}>{data[collection.key] === null ? 'Unavailable · Open collection' : 'Manage collection'}</Link>
          </section>
        ))}
      </div>
      <div className={styles.overviewGrid}>
        <div className={styles.overviewMain}>
          <section className={styles.panel} aria-labelledby="dashboard-website-pages">
            <div className={styles.panelHeader}><h2 id="dashboard-website-pages">Website pages</h2></div>
            <ul className={styles.websitePages}>
              {dashboardPages.map(page => (
                <li key={page.href}>
                  <Link href={page.href} className={styles.websitePageLink}>
                    <span>{page.label}</span>
                    <span className={page.status === 'editable' ? styles.editableBadge : styles.comingSoonBadge}>
                      {page.status === 'editable' ? 'Editable' : 'Coming soon'}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section className={styles.panel}>
            <div className={styles.panelHeader}><div><h2>Content library</h2><p>Your website, organized by collection.</p></div><span className={styles.panelMeta}>{collections.length} collections</span></div>
            {collections.map((collection) => (
              <div className={styles.collectionRow} key={collection.key}>
                <div><h3>{collection.title}</h3><p>{collection.description}</p></div>
                <Link href={collection.href} aria-label={`Manage ${collection.title}`}>Manage</Link>
              </div>
            ))}
          </section>
        </div>
        <div className={styles.overviewStack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}><div><h2>Create something new</h2><p>Start with the content you want to share.</p></div></div>
            <div className={styles.quickActions}>
              <Link href="/dashboard/publications/new">Write a publication</Link>
              <Link href="/dashboard/speaking/videos/new">Add a video</Link>
              <Link href="/dashboard/speaking/press/new">Add a press feature</Link>
              <Link href="/dashboard/speaking/testimonials/new">Add a testimonial</Link>
            </div>
          </section>
          <section className={styles.editorialNote}><h2>Ready for the website?</h2><p>Review titles, links, and images before saving. For testimonials, use a draft until the feedback is approved for publication.</p></section>
        </div>
      </div>
      <section className={`${styles.panel} ${styles.recentPanel}`}>
        <div className={styles.panelHeader}><div><h2>Recently updated publications</h2><p>Pick up where you left off.</p></div><Link href="/dashboard/publications">View all</Link></div>
        {data.recentPublications?.length ? data.recentPublications.map((publication) => (
          <div className={styles.recentRow} key={publication.id}>
            <div><h3>{publication.title}</h3><p>{publication.category} · {new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' }).format(new Date(publication.updated_at))}</p></div>
            <Link href={`/dashboard/publications/${publication.id}/edit`} aria-label={`Edit ${publication.title}`}>Edit</Link>
          </div>
        )) : <p className={styles.emptyState}>{data.recentPublications === null ? 'Recent publications are temporarily unavailable.' : 'Your publications will appear here as you add them.'}</p>}
      </section>
    </main>
  );
}
