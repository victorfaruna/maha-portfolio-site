export type DashboardLink = {
  href: string;
  label: string;
  breadcrumb?: string;
};

type DashboardStatus = 'editable' | 'coming-soon';

export type DashboardItem = DashboardLink & {
  status: DashboardStatus;
  children?: readonly DashboardLink[];
};

export const dashboardOverview: DashboardLink = { href: '/dashboard', label: 'Overview' };
export const aiSolutionsOverviewAnchor = 'ai-solutions-overview';
export const aiSolutionsInActionAnchor = 'in-action-editor';

export const dashboardPages: readonly DashboardItem[] = [
  { href: '/dashboard/home', label: 'Home', status: 'editable' },
  { href: '/dashboard/about', label: 'About', status: 'editable' },
  {
    href: '/dashboard/ai-solutions',
    label: 'AI Solutions',
    status: 'editable',
    children: [
      { href: '/dashboard/ai-solutions#' + aiSolutionsOverviewAnchor, label: 'Overview' },
      { href: '/dashboard/ai-solutions#' + aiSolutionsInActionAnchor, label: 'In Action' },
    ],
  },
  { href: '/dashboard/publications', label: 'Research & Publications', breadcrumb: 'Research & publications', status: 'editable' },
  {
    href: '/dashboard/speaking',
    label: 'Speaking & Media',
    status: 'editable',
    children: [
      { href: '/dashboard/speaking/videos', label: 'Watch & listen' },
      { href: '/dashboard/speaking/press', label: 'Press & media archive', breadcrumb: 'Press & media' },
      { href: '/dashboard/speaking/testimonials', label: 'Testimonials' },
    ],
  },
  { href: '/dashboard/awards', label: 'Awards & Fellowships', status: 'editable' },
];

export const dashboardSite: readonly DashboardItem[] = [
  { href: '/dashboard/messages', label: 'Messages', status: 'editable' },
  { href: '/dashboard/media', label: 'Media library', status: 'editable' },
];

const breadcrumbLinks = [...dashboardPages, ...dashboardSite].flatMap(item => [...(item.children ?? []), item]);

export function isDashboardPath(pathname: string, href: string) {
  return pathname === href || (href !== dashboardOverview.href && pathname.startsWith(`${href}/`));
}

export function getDashboardBreadcrumb(pathname: string) {
  const link = breadcrumbLinks.find(item => isDashboardPath(pathname, item.href));
  return link?.breadcrumb ?? link?.label ?? dashboardOverview.label;
}
