"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWallet } from "@/hooks/wallet/useWallet";
import { useState } from "react";
import { WalletConnect } from "./WalletConnect";

export function Navigation() {
  const { isConnected, account, chainId, disconnect } = useWallet();
  const pathname = usePathname();
  const [showMenu, setShowMenu] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const shortenAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const getNetworkName = (id: number | null) => {
    if (!id) return "Unknown";
    if (id === 31337) return "Localhost";
    if (id === 11155111) return "Sepolia";
    return `Chain ${id}`;
  };

  const isActive = (path: string) => pathname === path;

  const navLinks = [
    { href: "/playground", label: "🎮 Playground", icon: "🎮" },
    { href: "/leaderboard", label: "🏆 Leaderboard", icon: "🏆" },
    { href: "/history", label: "📜 History", icon: "📜" },
    { href: "/profile", label: "👤 Profile", icon: "👤" },
  ];

  return (
    <>
      <nav className="border-b border-border bg-surface sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
              <span className="text-2xl">🎯</span>
              <span className="font-bold text-xl text-primary">
                FHE Aim Trainer
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive(link.href)
                      ? "bg-primary text-white"
                      : "text-text hover:bg-background hover:text-primary"
                  }`}
                >
                  <span className="mr-1.5">{link.icon}</span>
                  {link.label.replace(/^[^\s]+ /, "")}
                </Link>
              ))}
            </div>

            {/* Right Side - Network & Wallet */}
            <div className="hidden md:flex items-center space-x-3">
              {/* Network Indicator */}
              {isConnected && chainId && (
                <div className="flex items-center space-x-2 px-3 py-1.5 bg-background border border-border rounded-lg">
                  <span className="w-2 h-2 bg-success rounded-full animate-pulse"></span>
                  <span className="text-xs font-medium text-textSecondary">
                    {getNetworkName(chainId)}
                  </span>
                </div>
              )}

              {/* Wallet Button */}
              {isConnected ? (
                <div className="relative">
                  <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity font-medium"
                  >
                    <span>💳</span>
                    <span className="text-sm">
                      {account ? shortenAddress(account) : "Connected"}
                    </span>
                    <span className="text-xs">{showMenu ? "▲" : "▼"}</span>
                  </button>

                  {showMenu && (
                    <>
                      <div 
                        className="fixed inset-0 z-10" 
                        onClick={() => setShowMenu(false)}
                      />
                      <div className="absolute right-0 mt-2 w-64 bg-surface border border-border rounded-lg shadow-xl z-20 overflow-hidden">
                        <div className="p-4 bg-background border-b border-border">
                          <p className="text-xs text-textSecondary mb-2 uppercase font-semibold">Connected Wallet</p>
                          <p className="text-sm font-mono break-all bg-surface px-2 py-1 rounded">{account}</p>
                        </div>
                        <button
                          onClick={() => {
                            disconnect();
                            setShowMenu(false);
                          }}
                          className="w-full px-4 py-3 text-left text-sm font-medium hover:bg-error hover:bg-opacity-10 transition-colors text-error flex items-center space-x-2"
                        >
                          <span>🚪</span>
                          <span>Disconnect Wallet</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setShowWalletModal(true)}
                  className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:opacity-90 transition-opacity shadow-md flex items-center space-x-2"
                >
                  <span>💳</span>
                  <span>Connect Wallet</span>
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="md:hidden p-2 hover:bg-background rounded-lg transition-colors"
            >
              <span className="text-2xl">{showMobileMenu ? "✕" : "☰"}</span>
            </button>
          </div>

          {/* Mobile Menu */}
          {showMobileMenu && (
            <div className="md:hidden py-4 border-t border-border">
              <div className="space-y-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setShowMobileMenu(false)}
                    className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                      isActive(link.href)
                        ? "bg-primary text-white"
                        : "text-text hover:bg-background"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                
                <div className="pt-4 border-t border-border">
                  {isConnected ? (
                    <>
                      {chainId && (
                        <div className="px-4 py-2 mb-2 bg-background rounded-lg">
                          <span className="text-xs text-textSecondary">Network: </span>
                          <span className="text-xs font-medium">{getNetworkName(chainId)}</span>
                        </div>
                      )}
                      <div className="px-4 py-2 mb-2 bg-background rounded-lg">
                        <p className="text-xs text-textSecondary mb-1">Wallet</p>
                        <p className="text-xs font-mono break-all">{account}</p>
                      </div>
                      <button
                        onClick={() => {
                          disconnect();
                          setShowMobileMenu(false);
                        }}
                        className="w-full px-4 py-3 text-left text-sm font-medium bg-error bg-opacity-10 text-error rounded-lg"
                      >
                        🚪 Disconnect Wallet
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        setShowWalletModal(true);
                        setShowMobileMenu(false);
                      }}
                      className="w-full px-4 py-3 bg-primary text-white rounded-lg font-medium"
                    >
                      💳 Connect Wallet
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Wallet Connect Modal */}
      {showWalletModal && (
        <WalletConnect onClose={() => setShowWalletModal(false)} />
      )}
    </>
  );
}

