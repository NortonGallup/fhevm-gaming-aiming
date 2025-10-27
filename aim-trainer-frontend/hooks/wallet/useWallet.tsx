"use client";

import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from "react";
import { BrowserProvider, Eip1193Provider } from "ethers";
import type { Signer } from "ethers";
import { useEip6963 } from "./useEip6963";
import { useFhevm } from "@/fhevm/useFhevm";

interface WalletContextValue {
  isConnected: boolean;
  account: string | null;
  chainId: number | null;
  provider: BrowserProvider | null;
  signer: Signer | null;
  connect: (providerUuid: string) => Promise<void>;
  disconnect: () => void;
  isConnecting: boolean;
  error: Error | null;
}

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  CONNECTED: "wallet.connected",
  LAST_PROVIDER: "wallet.lastConnectorId",
  LAST_PROVIDER_NAME: "wallet.lastProviderName",
  LAST_ACCOUNT: "wallet.lastAccounts",
  LAST_CHAIN: "wallet.lastChainId",
};

export function WalletProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<Signer | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const eip6963Providers = useEip6963();
  const { createInstance } = useFhevm();
  const reconnectAttemptedRef = useRef(false);
  const currentProviderRef = useRef<Eip1193Provider | null>(null);
  const eventListenersSetupRef = useRef(false);

  const clearPersistence = () => {
    localStorage.removeItem(STORAGE_KEYS.CONNECTED);
    localStorage.removeItem(STORAGE_KEYS.LAST_PROVIDER);
    localStorage.removeItem(STORAGE_KEYS.LAST_PROVIDER_NAME);
    localStorage.removeItem(STORAGE_KEYS.LAST_ACCOUNT);
    localStorage.removeItem(STORAGE_KEYS.LAST_CHAIN);
  };

  const disconnect = useCallback(() => {
    setIsConnected(false);
    setAccount(null);
    setChainId(null);
    setProvider(null);
    setSigner(null);
    clearPersistence();
    eventListenersSetupRef.current = false;
    currentProviderRef.current = null;
  }, []);

  const setupEventListeners = useCallback((ethProvider: Eip1193Provider) => {
    // Avoid duplicate event listeners
    if (currentProviderRef.current === ethProvider && eventListenersSetupRef.current) {
      console.log("✓ Event listeners already set up");
      return;
    }

    console.log("📡 Setting up event listeners");
    
    // Remove old listeners if provider changed
    if (currentProviderRef.current && currentProviderRef.current !== ethProvider) {
      console.log("🗑️ Removing old event listeners");
      // @ts-ignore
      currentProviderRef.current.removeAllListeners?.();
    }

    currentProviderRef.current = ethProvider;
    eventListenersSetupRef.current = true;

    // Use addEventListener pattern for EIP-1193 providers
    const handleAccountsChanged = (accounts: unknown) => {
      console.log("👛 Accounts changed:", accounts);
      const accountsArray = accounts as string[];
      if (accountsArray.length === 0) {
        disconnect();
      } else {
        setAccount(accountsArray[0]);
        localStorage.setItem(STORAGE_KEYS.LAST_ACCOUNT, accountsArray[0]);
      }
    };

    const handleChainChanged = (newChainId: unknown) => {
      console.log("⛓️ Chain changed:", newChainId);
      const chainIdNum = Number(newChainId);
      setChainId(chainIdNum);
      localStorage.setItem(STORAGE_KEYS.LAST_CHAIN, chainIdNum.toString());
      window.location.reload(); // Reload to reinitialize FHEVM
    };

    const handleDisconnect = () => {
      console.log("🔌 Wallet disconnected");
      disconnect();
    };

    // @ts-ignore - EIP-1193 providers have event emitter interface
    if (ethProvider.on) {
      // @ts-ignore
      ethProvider.on("accountsChanged", handleAccountsChanged);
      // @ts-ignore
      ethProvider.on("chainChanged", handleChainChanged);
      // @ts-ignore
      ethProvider.on("disconnect", handleDisconnect);
      console.log("✅ Event listeners set up successfully");
    }
  }, [disconnect]);

  const attemptReconnect = useCallback(async (
    providerUuid: string, 
    providerName: string | null,
    providers: typeof eip6963Providers
  ) => {
    try {
      console.log("🔄 Attempting auto-reconnect");
      console.log("   Saved UUID:", providerUuid);
      console.log("   Saved Name:", providerName);
      console.log("   Available providers:", providers.map(p => `${p.info.name} (${p.info.uuid})`));
      
      // Try matching by UUID first
      let providerDetail = providers.find((p) => p.info.uuid === providerUuid);
      
      // If UUID doesn't match, try matching by name (UUID might have changed)
      if (!providerDetail && providerName) {
        console.log("⚠️ UUID not found, trying to match by name...");
        providerDetail = providers.find((p) => p.info.name === providerName);
        if (providerDetail) {
          console.log("✓ Matched by name:", providerDetail.info.name);
          // Update stored UUID to the new one
          localStorage.setItem(STORAGE_KEYS.LAST_PROVIDER, providerDetail.info.uuid);
        }
      }
      
      // If still not found and there's only one provider, use it
      if (!providerDetail && providers.length === 1) {
        console.log("⚠️ No match found, but only one provider available, using it");
        providerDetail = providers[0];
        // Update both UUID and name
        localStorage.setItem(STORAGE_KEYS.LAST_PROVIDER, providerDetail.info.uuid);
        localStorage.setItem(STORAGE_KEYS.LAST_PROVIDER_NAME, providerDetail.info.name);
      }
      
      if (!providerDetail) {
        console.error("❌ No suitable provider found");
        clearPersistence();
        return;
      }

      console.log("✓ Provider found:", providerDetail.info.name, `(${providerDetail.info.uuid})`);

      const ethProvider = new BrowserProvider(providerDetail.provider);
      
      // Silent check - use eth_accounts instead of eth_requestAccounts
      const accounts = await providerDetail.provider.request({
        method: "eth_accounts",
      }) as string[];

      console.log("✓ Accounts check:", accounts.length > 0 ? `Found ${accounts.length}` : "None");

      if (accounts.length === 0) {
        // No accounts, clear storage
        console.log("❌ No accounts found, clearing persistence");
        clearPersistence();
        return;
      }

      const network = await ethProvider.getNetwork();
      const newSigner = await ethProvider.getSigner();

      setProvider(ethProvider);
      setSigner(newSigner);
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));
      setIsConnected(true);

      console.log("✅ Auto-reconnected successfully!");
      console.log("   Account:", accounts[0]);
      console.log("   Network:", network.chainId.toString());

      // Initialize FHEVM
      await createInstance(providerDetail.provider);

      // Setup event listeners
      setupEventListeners(providerDetail.provider);
    } catch (err) {
      console.error("❌ Auto-reconnect failed:", err);
      clearPersistence();
    }
  }, [createInstance, setupEventListeners]);

  // Auto-reconnect on mount with retry logic
  useEffect(() => {
    const savedConnected = localStorage.getItem(STORAGE_KEYS.CONNECTED);
    const lastProviderUuid = localStorage.getItem(STORAGE_KEYS.LAST_PROVIDER);
    const lastProviderName = localStorage.getItem(STORAGE_KEYS.LAST_PROVIDER_NAME);

    if (savedConnected !== "true" || !lastProviderUuid) {
      return;
    }

    // Skip if already attempted
    if (reconnectAttemptedRef.current) {
      console.log("⏭️ Reconnect already attempted, skipping");
      return;
    }

    console.log("💾 Found saved connection, waiting for providers...");
    console.log("   Provider UUID:", lastProviderUuid);
    console.log("   Provider Name:", lastProviderName);
    console.log("   Available providers:", eip6963Providers.length);

    if (eip6963Providers.length > 0) {
      // Mark as attempted immediately to prevent duplicate attempts
      reconnectAttemptedRef.current = true;
      
      // Small delay to ensure providers are fully initialized
      console.log("⏰ Scheduling reconnect in 100ms...");
      setTimeout(() => {
        attemptReconnect(lastProviderUuid, lastProviderName, eip6963Providers);
      }, 100);
    } else {
      // Retry after a short delay if providers not loaded yet
      console.log("⏳ Waiting for providers to load...");
      const timeoutId = setTimeout(() => {
        console.log("🔄 Retry check - providers available:", eip6963Providers.length);
        if (eip6963Providers.length > 0 && !reconnectAttemptedRef.current) {
          reconnectAttemptedRef.current = true;
          attemptReconnect(lastProviderUuid, lastProviderName, eip6963Providers);
        }
      }, 500);
      return () => {
        console.log("🧹 Cleaning up reconnect timeout");
        clearTimeout(timeoutId);
      };
    }
  }, [eip6963Providers, attemptReconnect]);

  const connect = useCallback(async (providerUuid: string) => {
    try {
      setIsConnecting(true);
      setError(null);

      const providerDetail = eip6963Providers.find((p) => p.info.uuid === providerUuid);
      if (!providerDetail) {
        throw new Error("Provider not found");
      }

      const accounts = await providerDetail.provider.request({
        method: "eth_requestAccounts",
      }) as string[];

      if (accounts.length === 0) {
        throw new Error("No accounts found");
      }

      const ethProvider = new BrowserProvider(providerDetail.provider);
      const network = await ethProvider.getNetwork();
      const newSigner = await ethProvider.getSigner();

      setProvider(ethProvider);
      setSigner(newSigner);
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));
      setIsConnected(true);

      // Save to localStorage
      localStorage.setItem(STORAGE_KEYS.CONNECTED, "true");
      localStorage.setItem(STORAGE_KEYS.LAST_PROVIDER, providerUuid);
      localStorage.setItem(STORAGE_KEYS.LAST_PROVIDER_NAME, providerDetail.info.name);
      localStorage.setItem(STORAGE_KEYS.LAST_ACCOUNT, accounts[0]);
      localStorage.setItem(STORAGE_KEYS.LAST_CHAIN, network.chainId.toString());

      // Initialize FHEVM
      await createInstance(providerDetail.provider);

      // Setup event listeners
      setupEventListeners(providerDetail.provider);
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setIsConnecting(false);
    }
  }, [eip6963Providers, createInstance, setupEventListeners]);

  return (
    <WalletContext.Provider
      value={{
        isConnected,
        account,
        chainId,
        provider,
        signer,
        connect,
        disconnect,
        isConnecting,
        error,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
}

