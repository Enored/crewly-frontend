import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useLocation } from 'react-router-dom';
import {
  ADMINISTRATION_DASHBOARD_HOME,
  FINANCE_DASHBOARD_HOME,
  HUMAN_RESOURCES_DASHBOARD_HOME,
} from '@/layouts/shared/dashboard-context-dropdown';
import { useSettings } from '@/providers/settings-provider';

export type WorkspaceId =
  | 'client-api'
  | 'finance'
  | 'human-resources'
  | 'administration';

type WorkspaceContextValue = {
  activeWorkspace: WorkspaceId;
  setActiveWorkspace: (workspace: WorkspaceId) => void;
  isWorkspaceContext: boolean;
};

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(
  undefined,
);

const WORKSPACE_LAYOUT: Record<WorkspaceId, string> = {
  'client-api': 'demo4',
  finance: 'finance',
  'human-resources': 'human-resources',
  administration: 'administration',
};

export const WORKSPACE_PATH_TO_ID: Record<string, WorkspaceId> = {
  '/': 'client-api',
  [FINANCE_DASHBOARD_HOME]: 'finance',
  [HUMAN_RESOURCES_DASHBOARD_HOME]: 'human-resources',
  [ADMINISTRATION_DASHBOARD_HOME]: 'administration',
};

function workspaceFromPathname(pathname: string): WorkspaceId | null {
  if (pathname === FINANCE_DASHBOARD_HOME) return 'finance';
  if (pathname === HUMAN_RESOURCES_DASHBOARD_HOME) return 'human-resources';
  if (pathname === ADMINISTRATION_DASHBOARD_HOME) return 'administration';
  if (pathname === '/') return 'client-api';
  return null;
}

export function WorkspaceProvider({ children }: PropsWithChildren) {
  const { pathname } = useLocation();
  const { setOption } = useSettings();
  const [activeWorkspace, setActiveWorkspaceState] =
    useState<WorkspaceId>('client-api');

  const setActiveWorkspace = useCallback((workspace: WorkspaceId) => {
    setActiveWorkspaceState(workspace);
  }, []);

  useEffect(() => {
    const fromPath = workspaceFromPathname(pathname);
    if (fromPath) {
      setActiveWorkspaceState(fromPath);
    }
  }, [pathname]);

  useEffect(() => {
    setOption('layout', WORKSPACE_LAYOUT[activeWorkspace]);
  }, [activeWorkspace, setOption]);

  const value = useMemo(
    () => ({
      activeWorkspace,
      setActiveWorkspace,
      isWorkspaceContext: activeWorkspace !== 'client-api',
    }),
    [activeWorkspace, setActiveWorkspace],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within WorkspaceProvider');
  }
  return context;
}
