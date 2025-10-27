"use client";

import Link from "next/link";
import { useWallet } from "@/hooks/wallet/useWallet";
import { designTokens } from "@/design-tokens";

export default function Home() {
  const { isConnected } = useWallet();

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-8 bg-gradient-to-br from-background via-surface to-background">
      <div className="max-w-6xl w-full space-y-12">
        {/* Logo & Title */}
        <div className="text-center space-y-4">
          <div className="text-6xl mb-4">🎯</div>
          <h1 className="text-5xl md:text-6xl font-bold text-primary">
            FHE Aim Trainer
          </h1>
          <p className="text-xl md:text-2xl text-textSecondary max-w-2xl mx-auto">
            Privacy-Preserving On-Chain Shooting Range Powered by FHEVM
          </p>
        </div>

        {/* Main Navigation Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
          <NavCard
            href="/playground"
            icon="🎮"
            title="Playground"
            description="Start playing and test your aim"
            primary
          />
          <NavCard
            href="/leaderboard"
            icon="🏆"
            title="Leaderboard"
            description="View top players and rankings"
          />
          <NavCard
            href="/history"
            icon="📜"
            title="History"
            description="Check your game records"
          />
          <NavCard
            href="/profile"
            icon="👤"
            title="Profile"
            description="Manage your stats & privacy"
          />
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <FeatureCard
            icon="🔒"
            title="Encrypted Stats"
            description="Your accuracy and reaction time stay encrypted on-chain using FHEVM"
          />
          <FeatureCard
            icon="⚖️"
            title="Fair Competition"
            description="Compete fairly with homomorphic encryption-powered leaderboards"
          />
          <FeatureCard
            icon="🎮"
            title="Data Sovereignty"
            description="You control who can decrypt and view your gaming performance"
          />
        </div>

        {/* Connection Status */}
        {!isConnected && (
          <div className="mt-12 p-6 bg-primary bg-opacity-10 border-2 border-primary rounded-lg text-center">
            <p className="text-lg font-semibold mb-2">Ready to Start?</p>
            <p className="text-textSecondary mb-4">Connect your wallet to begin playing</p>
            <Link
              href="/connect"
              className="inline-block px-8 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
            >
              💳 Connect Wallet
            </Link>
          </div>
        )}

        {/* Design Info */}
        <div className="mt-8 p-4 bg-surface rounded-lg border border-border text-center">
          <p className="text-xs text-textSecondary">
            Design: {designTokens.system} · Colors: {designTokens.colorSchemeName} · Typography: {designTokens.typographyName}
          </p>
        </div>
      </div>
    </div>
  );
}

function NavCard({
  href,
  icon,
  title,
  description,
  primary,
}: {
  href: string;
  icon: string;
  title: string;
  description: string;
  primary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group p-6 rounded-lg border-2 transition-all hover:scale-105 hover:shadow-lg ${
        primary
          ? "bg-primary text-white border-primary"
          : "bg-surface border-border hover:border-primary"
      }`}
    >
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className={`text-xl font-bold mb-2 ${primary ? "text-white" : "text-primary"}`}>
        {title}
      </h3>
      <p className={`text-sm ${primary ? "text-white text-opacity-90" : "text-textSecondary"}`}>
        {description}
      </p>
      <div className={`mt-4 text-sm font-medium ${primary ? "text-white" : "text-primary"}`}>
        {primary ? "Start Now →" : "View →"}
      </div>
    </Link>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="p-6 bg-surface rounded-lg border border-border hover:border-primary transition-colors">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-textSecondary">{description}</p>
    </div>
  );
}

