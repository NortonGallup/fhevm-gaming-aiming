"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useWallet } from "@/hooks/wallet/useWallet";
import { WalletConnect } from "@/components/WalletConnect";

export default function ConnectPage() {
  const router = useRouter();
  const { isConnected } = useWallet();

  useEffect(() => {
    if (isConnected) {
      router.push("/playground");
    }
  }, [isConnected, router]);

  return (
    <main className="min-h-screen flex flex-col">
      <nav className="p-4 border-b border-border">
        <Link href="/" className="text-primary hover:underline">
          ← Back to Home
        </Link>
      </nav>

      <div className="flex-1 flex items-center justify-center p-8">
        <WalletConnect />
      </div>
    </main>
  );
}

