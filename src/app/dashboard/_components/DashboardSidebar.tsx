'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { logoutAction } from '@/app/actions/auth';
import { dashboardOverview, dashboardPages, dashboardSite, isDashboardPath, type DashboardItem, type DashboardLink } from '../navigation';
import styles from '../dashboard.module.css';

const groups = [
  { label: 'Pages', items: dashboardPages },
  { label: 'Site', items: dashboardSite },
];

type SidebarNavigationProps = {
  pathname: string;
  closeMenu: () => void;
};

function subscribeToFragment(callback: () => void) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

function SidebarLink({ item, pathname, closeMenu, active = isDashboardPath(pathname, item.href) }: SidebarNavigationProps & {
  item: DashboardLink & { status?: DashboardItem['status'] };
  active?: boolean;
}) {
  const className = styles.navLink + (active ? ' ' + styles.navActive : '');
  if (item.href.includes('#')) {
    return <a href={item.href} onClick={closeMenu} aria-current={active ? 'location' : undefined} className={className}>{item.label}</a>;
  }

  return (
    <Link href={item.href} onClick={closeMenu} aria-current={active ? 'page' : undefined} className={className}>
      <span>{item.label}</span>
      {item.status === 'coming-soon' && <span className={styles.navBadge}>Soon</span>}
    </Link>
  );
}

function SectionNavigation({ item, pathname, closeMenu, fragment }: SidebarNavigationProps & { item: DashboardItem; fragment: string }) {
  const active = isDashboardPath(pathname, item.href);
  const [expanded, setExpanded] = useState(active);
  const controlsId = 'dashboard-' + item.href.split('/').at(-1) + '-navigation';
  const currentChild = item.children?.find(child => child.href === pathname + fragment)
    ?? item.children?.find(child => isDashboardPath(pathname, child.href.split('#')[0]));

  return (
    <div>
      <button
        type="button"
        className={`${styles.navLink} ${styles.navToggle} ${active ? styles.navActive : ''}`}
        aria-expanded={expanded}
        aria-controls={controlsId}
        onClick={() => setExpanded(open => !open)}
      >
        <span>{item.label}</span>
        <ChevronDown size={14} aria-hidden="true" className={styles.navChevron} />
      </button>
      <div id={controlsId} className={styles.navChildren} hidden={!expanded}>
        {item.children?.map(child => <SidebarLink key={child.href} item={child} pathname={pathname} closeMenu={closeMenu} active={child === currentChild} />)}
      </div>
    </div>
  );
}

export function DashboardSidebar() {
  const pathname = usePathname();
  const fragment = useSyncExternalStore(subscribeToFragment, () => window.location.hash, () => '');
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => setMobileOpen(false);

  return (
    <aside className={styles.sidebar} onKeyDown={event => {
      if (event.key !== 'Escape' || !mobileOpen) return;
      closeMenu();
      menuButtonRef.current?.focus();
    }}>
      <div className={styles.sidebarBrand}>
        <Link href={dashboardOverview.href} onClick={closeMenu} className={styles.brandName}>Maha Jouini<span>Content studio</span></Link>
        <button ref={menuButtonRef} type="button" className={styles.menuButton} aria-expanded={mobileOpen} aria-controls="dashboard-navigation" onClick={() => setMobileOpen(open => !open)}>{mobileOpen ? 'Close menu' : 'Menu'}</button>
      </div>
      <div id="dashboard-navigation" className={`${styles.sidebarNavigation} ${mobileOpen ? styles.navigationOpen : ''}`}>
        <nav aria-label="Dashboard navigation" className={styles.navigation}>
          <SidebarLink item={dashboardOverview} pathname={pathname} closeMenu={closeMenu} />
          {groups.map((group) => (
            <div key={group.label} className={styles.navGroup}>
              <p className={styles.navLabel}>{group.label}</p>
              {group.items.map(item => item.children ? (
                <SectionNavigation key={`${item.href}:${pathname}`} item={item} pathname={pathname} closeMenu={closeMenu} fragment={fragment} />
              ) : (
                <SidebarLink key={item.href} item={item} pathname={pathname} closeMenu={closeMenu} />
              ))}
            </div>
          ))}
        </nav>
        <div className={styles.sidebarAccount}>
          <p className={styles.accountName}>Maha Jouini<span>Administrator</span></p>
          <form action={logoutAction}><button type="submit" className={styles.logoutButton}>Sign out</button></form>
        </div>
      </div>
    </aside>
  );
}
