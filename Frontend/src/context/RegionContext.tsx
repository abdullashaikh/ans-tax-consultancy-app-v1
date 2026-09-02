import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
export type Region = "INDIA" | "UAE";

interface RegionContextValue {
  /** Currently selected region, or null if not yet chosen */
  region: Region | null;
  /** Whether the first-visit selector modal should be visible */
  showSelector: boolean;
  /** Confirm a region selection (persists to localStorage, hides modal) */
  selectRegion: (r: Region) => void;
  /** Open the region switcher manually (e.g. from header) */
  openSelector: () => void;
  /** Dismiss without selecting (keeps previous preference, silently defaults to INDIA) */
  dismissSelector: () => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const STORAGE_KEY = "ans_preferred_region";

// ─── Context ─────────────────────────────────────────────────────────────────
const RegionContext = createContext<RegionContextValue>({
  region: null,
  showSelector: false,
  selectRegion: () => {},
  openSelector: () => {},
  dismissSelector: () => {},
});

// ─── Provider ─────────────────────────────────────────────────────────────────
export const RegionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [region, setRegion] = useState<Region | null>(null);
  const [showSelector, setShowSelector] = useState(false);

  // On mount: check localStorage; if no preference yet show modal after short delay
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "INDIA" || stored === "UAE") {
      setRegion(stored as Region);
      setShowSelector(false);
    } else {
      const t = setTimeout(() => setShowSelector(true), 600);
      return () => clearTimeout(t);
    }
  }, []);

  const selectRegion = useCallback((r: Region) => {
    localStorage.setItem(STORAGE_KEY, r);
    setRegion(r);
    setShowSelector(false);
  }, []);

  const openSelector = useCallback(() => setShowSelector(true), []);

  const dismissSelector = useCallback(() => {
    if (!region) {
      localStorage.setItem(STORAGE_KEY, "INDIA");
      setRegion("INDIA");
    }
    setShowSelector(false);
  }, [region]);

  return (
    <RegionContext.Provider value={{ region, showSelector, selectRegion, openSelector, dismissSelector }}>
      {children}
    </RegionContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
export const useRegion = () => useContext(RegionContext);
