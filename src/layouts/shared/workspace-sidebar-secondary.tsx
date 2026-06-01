import { ReactNode } from 'react';
import { useLocation } from 'react-router';
import { SidebarMenuDashboard as Demo4SidebarMenuDashboard } from '@/layouts/demo4/components/sidebar-menu-dashboard';
import { SidebarMenuDefault as Demo4SidebarMenuDefault } from '@/layouts/demo4/components/sidebar-menu-default';
import { DashboardSidebarMenuDashboard } from '@/layouts/shared/dashboard-sidebar-menu-dashboard';
import { useWorkspace } from '@/providers/workspace-provider';

export function WorkspaceSidebarSecondary() {
  const { pathname } = useLocation();
  const { isWorkspaceContext } = useWorkspace();

  let menu: ReactNode;
  if (isWorkspaceContext) {
    menu = <DashboardSidebarMenuDashboard />;
  } else if (pathname === '/') {
    menu = <Demo4SidebarMenuDashboard />;
  } else {
    menu = <Demo4SidebarMenuDefault />;
  }

  return (
    <div className="grow shrink-0 ps-3.5 kt-scrollable-y-hover max-h-[calc(100vh-2rem)] pe-1 my-5">
      {menu}
    </div>
  );
}
