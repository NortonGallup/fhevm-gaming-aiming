"use client";

import { ReactNode } from "react";
import { FhevmProvider } from "@/fhevm/useFhevm";
import { WalletProvider } from "@/hooks/wallet/useWallet";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <FhevmProvider>
      <WalletProvider>
        {children}
      </WalletProvider>
    </FhevmProvider>
  );
}

