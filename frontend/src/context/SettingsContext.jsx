import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { categoryService, settingsService } from '../services/catalogService';

const SettingsContext = createContext(null);

const FALLBACK_SETTINGS = {
  storeName: 'UNIQUE MOBILE PLACE',
  currency: 'PKR',
  announcementEnabled: true,
  announcementText: 'Welcome to UNIQUE MOBILE PLACE',
  shippingFee: 250,
  freeShippingThreshold: 50000,
  taxRate: 0,
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [settingsRes, categoriesRes] = await Promise.all([settingsService.public(), categoryService.list()]);
      setSettings({ ...FALLBACK_SETTINGS, ...settingsRes.data.data.settings });
      setCategories(categoriesRes.data.data.categories || []);
    } catch {
      setSettings(FALLBACK_SETTINGS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({ settings, categories, loading, refresh }), [settings, categories, loading, refresh]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
