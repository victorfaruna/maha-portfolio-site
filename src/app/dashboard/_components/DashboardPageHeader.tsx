import Link from 'next/link';
import styles from '../dashboard.module.css';

export function DashboardPageHeader({ title, description, eyebrow = 'Content library', action }: {
  title: string;
  description: string;
  eyebrow?: string;
  action?: { href: string; label: string; newTab?: boolean };
}) {
  return (
    <div className={styles.pageHeader}>
      <div>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
        <p className={styles.pageDescription}>{description}</p>
      </div>
      {action && (
        <Link
          href={action.href}
          target={action.newTab ? '_blank' : undefined}
          rel={action.newTab ? 'noopener noreferrer' : undefined}
          className={action.newTab ? styles.secondaryButton : styles.primaryButton}
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
