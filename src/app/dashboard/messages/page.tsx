import Link from 'next/link';
import { requireAdminSession } from '@/lib/admin-session';
import { contactReplyHref } from '@/lib/contact';
import { readContactInbox } from '@/lib/contact-storage';
import { DashboardPageHeader } from '../_components/DashboardPageHeader';
import styles from '../dashboard.module.css';
import siteStyles from '../_components/site-tools.module.css';

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });

export default async function DashboardMessagesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdminSession();
  const pageNumber = Number((await searchParams).page ?? 1);
  const page = Number.isSafeInteger(pageNumber) && pageNumber >= 1 && pageNumber <= 100_000 ? pageNumber : 1;
  const inbox = await readContactInbox(page).catch(() => null);

  return (
    <main>
      <DashboardPageHeader eyebrow="Site" title="Messages" description="Enquiries sent through the website contact form." />
      {!inbox && <p role="alert" className={styles.errorNotice}>Messages could not be loaded. Refresh the page to try again.</p>}
      {inbox && (
        <>
          {inbox.messages.length ? (
            <ul className={siteStyles.messageList}>
              {inbox.messages.map(({ id, firstName, lastName, email, message, receivedAt }) => (
                <li key={id} className={styles.panel}>
                  <article className={siteStyles.message}>
                    <header className={siteStyles.messageHeader}>
                      <div>
                        <h2>{firstName} {lastName}</h2>
                        <p>{email}</p>
                      </div>
                      <time dateTime={receivedAt}>{dateFormat.format(new Date(receivedAt))} UTC</time>
                    </header>
                    <p className={siteStyles.messageBody}>{message}</p>
                    <a className={styles.secondaryButton} href={contactReplyHref(email)}>Reply by email</a>
                  </article>
                </li>
              ))}
            </ul>
          ) : <p className={siteStyles.empty}>{page === 1 ? 'No messages have arrived yet.' : 'There are no messages on this page.'}</p>}
          {(page > 1 || inbox.hasNext) && (
            <nav className={siteStyles.controls} aria-label="Inbox pages">
              {page > 1 && <Link href={page === 2 ? '/dashboard/messages' : '/dashboard/messages?page=' + (page - 1)} className={styles.secondaryButton}>Newer messages</Link>}
              {inbox.hasNext && <Link href={'/dashboard/messages?page=' + (page + 1)} className={styles.secondaryButton}>Older messages</Link>}
            </nav>
          )}
        </>
      )}
    </main>
  );
}
