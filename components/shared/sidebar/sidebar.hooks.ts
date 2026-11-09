import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'sidebarExpanded';
// Fired in this tab when the value changes; the `storage` event covers other tabs
const CHANGE_EVENT = 'sidebarExpandedChange';

const subscribe = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
};

// Expanded unless explicitly saved as collapsed
const getSnapshot = () => window.localStorage.getItem(STORAGE_KEY) !== 'false';

// The server has no localStorage: render expanded, then switch after hydration
// without a hydration mismatch.
const getServerSnapshot = () => true;

const useIsSidebarExpanded = () => {
  const isSidebarExpanded = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleSidebar = () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(!isSidebarExpanded));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  return { isSidebarExpanded, toggleSidebar };
};

export default useIsSidebarExpanded;
