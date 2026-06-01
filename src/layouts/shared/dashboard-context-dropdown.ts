import {
  Badge,
  Building2,
  FileText,
  Landmark,
  LucideIcon,
  Settings,
  SquareCode,
  UserCircle,
  Users,
} from 'lucide-react';

export const FINANCE_DASHBOARD_HOME = '/finance';
export const HUMAN_RESOURCES_DASHBOARD_HOME = '/human-resources';
export const ADMINISTRATION_DASHBOARD_HOME = '/administration';

export const WORKSPACE_DASHBOARD_HOMES = [
  FINANCE_DASHBOARD_HOME,
  HUMAN_RESOURCES_DASHBOARD_HOME,
  ADMINISTRATION_DASHBOARD_HOME,
] as const;

export function isWorkspaceDashboardHome(pathname: string): boolean {
  return (WORKSPACE_DASHBOARD_HOMES as readonly string[]).includes(pathname);
}

export type DashboardContextDropdownItem = {
  title: string;
  path: string;
  icon: LucideIcon;
};

export const DASHBOARD_CONTEXT_DROPDOWN_ITEMS: DashboardContextDropdownItem[] =
  [
    { title: 'Client API', path: '/', icon: SquareCode },
    { title: 'Finance', path: FINANCE_DASHBOARD_HOME, icon: Landmark },
    {
      title: 'Human Resources',
      path: HUMAN_RESOURCES_DASHBOARD_HOME,
      icon: Users,
    },
    {
      title: 'Administration',
      path: ADMINISTRATION_DASHBOARD_HOME,
      icon: Building2,
    },
    {
      title: 'Profile',
      path: '/public-profile/profiles/company',
      icon: UserCircle,
    },
    {
      title: 'My Account',
      path: '/account/integrations',
      icon: Settings,
    },
    {
      title: 'Projects',
      path: '/public-profile/projects/3-columns',
      icon: FileText,
    },
    {
      title: 'Personal info',
      path: '/public-profile/profiles/creator',
      icon: Badge,
    },
  ];

export function getActiveDashboardContextItem(
  pathname: string,
  items: DashboardContextDropdownItem[] = DASHBOARD_CONTEXT_DROPDOWN_ITEMS,
): DashboardContextDropdownItem {
  const exact = items.find((item) => pathname === item.path);
  if (exact) return exact;

  const prefixMatch = items
    .filter((item) => item.path !== '/')
    .find((item) => pathname.startsWith(item.path));

  return prefixMatch ?? items[0];
}
