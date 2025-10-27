"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Eip1193Provider } from "ethers";
import { createFhevmInstance } from "./fhevm";
import type { FhevmInstance, FhevmStatus } from "./types";

interface FhevmContextValue {
  instance: FhevmInstance | null;
  status: FhevmStatus;
  error: Error | null;
  createInstance: (provider: Eip1193Provider | string) => Promise<void>;
}

const FhevmContext = createContext<FhevmContextValue | undefined>(undefined);

export function FhevmProvider({ children }: { children: ReactNode }) {
  const [instance, setInstance] = useState<FhevmInstance | null>(null);
  const [status, setStatus] = useState<FhevmStatus>("idle");
  const [error, setError] = useState<Error | null>(null);

  const createInstance = async (provider: Eip1193Provider | string) => {
    try {
      setError(null);
      setStatus("sdk-loading");
      
      const newInstance = await createFhevmInstance(provider, setStatus);
      setInstance(newInstance);
      setStatus("ready");
    } catch (err) {
      setError(err as Error);
      setStatus("error");
    }
  };

  return (
    <FhevmContext.Provider value={{ instance, status, error, createInstance }}>
      {children}
    </FhevmContext.Provider>
  );
}

export function useFhevm() {
  const context = useContext(FhevmContext);
  if (!context) {
    throw new Error("useFhevm must be used within FhevmProvider");
  }
  return context;
}

