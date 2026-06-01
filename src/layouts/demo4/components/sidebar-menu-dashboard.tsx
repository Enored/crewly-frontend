import { useCallback, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import {
  DASHBOARD_CONTEXT_DROPDOWN_ITEMS,
  getActiveDashboardContextItem,
} from '@/layouts/shared/dashboard-context-dropdown';
import {
  useWorkspace,
  WORKSPACE_PATH_TO_ID,
} from '@/providers/workspace-provider';
import {
  AccordionMenu,
  AccordionMenuClassNames,
  AccordionMenuGroup,
  AccordionMenuItem,
  AccordionMenuLabel,
} from '@/components/ui/accordion-menu';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface MenuItem {
  title: string;
  path?: string;
  active?: boolean;
}

interface MenuLabel {
  label: string;
}

type MenuNode = MenuItem | MenuLabel;

export function SidebarMenuDashboard() {
  const { pathname } = useLocation();
  const { setActiveWorkspace } = useWorkspace();

  const dropdownItems = DASHBOARD_CONTEXT_DROPDOWN_ITEMS;
  const currentDropdownItem = useMemo(
    () => getActiveDashboardContextItem(pathname, dropdownItems),
    [pathname, dropdownItems],
  );

  const menuItems = useMemo<MenuNode[]>(
    () => [
      { label: 'Configuration' },
      { title: 'API Setup', path: '/account/api-keys' },
      { title: 'Team Settings', path: '/account/home/settings-sidebar' },
      { title: 'Authentication', path: '/authentication/classic/sign-in' },
      { title: 'Endpoints Configs', path: '/account/appearance' },
      { title: 'Rate Limiting', path: '/public-profile/network' },
      { label: 'Security' },
      { title: 'Data Encryption', path: '/account/billing/enterprise' },
      { title: 'Text', path: '/account/security/overview' },
      { title: 'Access Control', path: '/account/security/privacy-settings' },
      { label: 'Analytics' },
      {
        title: 'Incident Response',
        path: '/account/security/current-sessions',
      },
      { title: 'Fetching Data', path: '/account/members/team-info' },
      { title: 'Custom Reports', path: '/account/home/user-profile' },
      {
        title: 'Real Time Analytics',
        path: '/account/home/settings-enterprise',
      },
      { title: 'Exporting Data', path: '/account/members/import-members' },
      { title: 'Dashboard Integration', path: '/account/members/team-info' },
    ],
    [],
  );

  const classNames: AccordionMenuClassNames = {
    root: 'space-y-1',
    label:
      'uppercase text-xs font-medium text-muted-foreground/80 pt-6 mb-2 pb-0',
    item: 'h-8 hover:bg-background border-accent text-accent-foreground hover:text-primary data-[selected=true]:text-primary data-[selected=true]:bg-background data-[selected=true]:font-medium',
  };

  const matchPath = useCallback(
    (path: string): boolean =>
      path === pathname || (path.length > 1 && pathname.startsWith(path)),
    [pathname],
  );

  const buildDropdown = () => {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            mode="input"
            className="w-full justify-between"
          >
            <span className="flex items-center gap-2">
              <currentDropdownItem.icon className="size-4" />
              {currentDropdownItem.title}
            </span>
            <ChevronDown className="size-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width)">
          {dropdownItems.map((item, index) => (
            <DropdownMenuItem key={index} asChild>
              <Link
                to={item.path}
                onClick={() => {
                  const workspace = WORKSPACE_PATH_TO_ID[item.path];
                  if (workspace) {
                    setActiveWorkspace(workspace);
                  }
                }}
              >
                <item.icon className="size-4" />
                <span>{item.title}</span>
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const buildMenu = () => {
    return (
      <AccordionMenu
        selectedValue={'/account/home/settings-sidebar'}
        matchPath={matchPath}
        type="single"
        collapsible
        classNames={classNames}
      >
        <AccordionMenuGroup>
          {menuItems.map((item, index) =>
            'label' in item ? (
              <AccordionMenuLabel key={index}>{item.label}</AccordionMenuLabel>
            ) : (
              <AccordionMenuItem
                key={index}
                value={item.path || `item-${index}`}
                className="text-sm"
              >
                <Link to={item.path || '#'}>{item.title}</Link>
              </AccordionMenuItem>
            ),
          )}
        </AccordionMenuGroup>
      </AccordionMenu>
    );
  };

  return (
    <div className="w-full space-y-1">
      {buildDropdown()}
      {buildMenu()}
    </div>
  );
}
