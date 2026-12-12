import { useCallback, useEffect, useState } from "react";

import {
  DEFAULT_MUSIC,
  DEFAULT_BOOK,
  getWidgetSettings,
  saveWidgetSetting,
} from "../api/siteSettings.api";

export function useWidgetSettings() {
  const [settings, setSettings] = useState({
    music: DEFAULT_MUSIC,
    reading: DEFAULT_BOOK,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshSettings = useCallback(async () => {
    try {
      setError(null);

      const data = await getWidgetSettings();
      setSettings(data);
    } catch (err) {
      setError(err.message || "Unable to load widget settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshSettings();
  }, [refreshSettings]);

  const saveSetting = async (key, value) => {
    await saveWidgetSetting(key, value);

    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  };

  return {
    settings,
    loading,
    error,
    saveSetting,
    refreshSettings,
  };
}
