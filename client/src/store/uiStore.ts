/**
 * UI Store — manages global UI state using Zustand
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  theme: 'dark' | 'light';
  sidebarOpen: boolean;
  infoPanel: boolean;
  controlPanel: boolean;
  pseudocodePanel: boolean;
  metricsPanel: boolean;
  colorblindMode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';
  reducedMotion: boolean;
  shortcutsModalOpen: boolean;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  setSidebarOpen: (open: boolean) => void;
  setInfoPanel: (open: boolean) => void;
  setControlPanel: (open: boolean) => void;
  setPseudocodePanel: (open: boolean) => void;
  setMetricsPanel: (open: boolean) => void;
  setColorblindMode: (mode: UIState['colorblindMode']) => void;
  setReducedMotion: (v: boolean) => void;
  setShortcutsModalOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    set => ({
      theme: 'dark',
      sidebarOpen: true,
      infoPanel: true,
      controlPanel: true,
      pseudocodePanel: false,
      metricsPanel: true,
      colorblindMode: 'none',
      reducedMotion: false,
      shortcutsModalOpen: false,
      setTheme: theme => set({ theme }),
      toggleTheme: () => set(s => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setSidebarOpen: sidebarOpen => set({ sidebarOpen }),
      setInfoPanel: infoPanel => set({ infoPanel }),
      setControlPanel: controlPanel => set({ controlPanel }),
      setPseudocodePanel: pseudocodePanel => set({ pseudocodePanel }),
      setMetricsPanel: metricsPanel => set({ metricsPanel }),
      setColorblindMode: colorblindMode => set({ colorblindMode }),
      setReducedMotion: reducedMotion => set({ reducedMotion }),
      setShortcutsModalOpen: shortcutsModalOpen => set({ shortcutsModalOpen }),
    }),
    { name: 'evosearch-ui' }
  )
);
