import React, { createContext, useContext, useState, useCallback } from 'react';

export interface GlobalFilters {
  powerType: string[];
  region: string[];
  timeRange: string;
  model: string;
  vin: string;
}

interface GlobalContextType {
  filters: GlobalFilters;
  setFilters: React.Dispatch<React.SetStateAction<GlobalFilters>>;
  updateFilter: (key: keyof GlobalFilters, value: any) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

const defaultFilters: GlobalFilters = {
  powerType: ['纯电', '增程'],
  region: ['华东', '华南', '华北', '西南'],
  timeRange: '近30天',
  model: '全部',
  vin: '',
};

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export function GlobalProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<GlobalFilters>(defaultFilters);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const updateFilter = useCallback((key: keyof GlobalFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  return (
    <GlobalContext.Provider value={{ filters, setFilters, updateFilter, sidebarCollapsed, setSidebarCollapsed }}>
      {children}
    </GlobalContext.Provider>
  );
}

export function useGlobal() {
  const ctx = useContext(GlobalContext);
  if (!ctx) throw new Error('useGlobal must be used within GlobalProvider');
  return ctx;
}
