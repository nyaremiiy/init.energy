"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type PowerRegionState = { regionId: string | null; setRegionId: (id: string) => void };

const PowerRegionContext = createContext<PowerRegionState | null>(null);

/**
 * The region a visitor chose in the calculator of a power page — shared with
 * «Відключення», so the day of sun there is the same region's. `null` until the
 * visitor picks one (or `?region=`): then the sections use the national average.
 */
export function PowerRegionProvider({ children }: { children: ReactNode }) {
  const [regionId, setRegionId] = useState<string | null>(null);
  return <PowerRegionContext.Provider value={{ regionId, setRegionId }}>{children}</PowerRegionContext.Provider>;
}

/** Outside the provider: no shared region (national average), setting does nothing. */
export function usePowerRegion(): PowerRegionState {
  return useContext(PowerRegionContext) ?? fallback;
}

const fallback: PowerRegionState = { regionId: null, setRegionId: () => {} };
