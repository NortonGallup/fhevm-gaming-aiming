"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@/hooks/wallet/useWallet";
import { useFHEAimTrainer } from "@/hooks/useFHEAimTrainer";
import { Contract } from "ethers";

interface PlayerStats {
  totalGames: number;
  totalScore: bigint;
  bestScore: bigint;
  totalHits: bigint;
  totalShots: bigint;
  isPublicViewAllowed: boolean;
}

interface DecryptedStats {
  totalScore: number | null;
  bestScore: number | null;
  totalHits: number | null;
  totalShots: number | null;
  avgAccuracy: number | null;
}

export default function ProfilePage() {
  const { isConnected, account } = useWallet();
  const { contract, decryptBatch, setPublicViewPermission, isSubmitting, error } = useFHEAimTrainer();
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [decryptedStats, setDecryptedStats] = useState<DecryptedStats>({
    totalScore: null,
    bestScore: null,
    totalHits: null,
    totalShots: null,
    avgAccuracy: null,
  });
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [isTogglingPublic, setIsTogglingPublic] = useState(false);

  useEffect(() => {
    if (isConnected && account && contract) {
      console.log("Loading profile stats...");
      loadStats();
    }
  }, [isConnected, account, contract]);

  const loadStats = async () => {
    if (!account || !contract) return;
    setIsLoadingStats(true);
    try {
      const playerStats = await contract.playerStats(account);
      setStats({
        totalGames: Number(playerStats.totalGames),
        totalScore: playerStats.totalScore,
        bestScore: playerStats.bestScore,
        totalHits: playerStats.totalHits,
        totalShots: playerStats.totalShots,
        isPublicViewAllowed: playerStats.isPublicViewAllowed,
      });
    } catch (err) {
      console.error("Failed to load player stats:", err);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const decryptStats = async () => {
    if (!stats) return;
    setIsDecrypting(true);
    try {
      // Batch decrypt all 4 fields at once (only 1 signature needed!)
      const handles = [
        stats.totalScore.toString(),
        stats.bestScore.toString(),
        stats.totalHits.toString(),
        stats.totalShots.toString(),
      ];

      console.log("🔓 Decrypting player stats with batch decryption");
      const results = await decryptBatch(handles);

      const totalScore = results[handles[0]];
      const bestScore = results[handles[1]];
      const totalHits = results[handles[2]];
      const totalShots = results[handles[3]];

      const avgAccuracy =
        totalHits !== null && totalShots !== null && Number(totalShots) > 0
          ? (Number(totalHits) / Number(totalShots)) * 100
          : null;

      setDecryptedStats({
        totalScore: totalScore !== null ? Number(totalScore) : null,
        bestScore: bestScore !== null ? Number(bestScore) : null,
        totalHits: totalHits !== null ? Number(totalHits) : null,
        totalShots: totalShots !== null ? Number(totalShots) : null,
        avgAccuracy,
      });

      console.log("✅ Player stats decrypted successfully");
    } catch (err) {
      console.error("Failed to decrypt stats:", err);
    } finally {
      setIsDecrypting(false);
    }
  };

  const togglePublicView = async () => {
    if (!stats) return;
    setIsTogglingPublic(true);
    try {
      await setPublicViewPermission(!stats.isPublicViewAllowed);
      await loadStats(); // Reload stats after toggle
    } catch (err) {
      console.error("Failed to toggle public view:", err);
    } finally {
      setIsTogglingPublic(false);
    }
  };

  const shortenAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h1 className="text-4xl font-bold mb-4">Profile</h1>
          <p className="text-textSecondary mb-4">Please connect your wallet to view your profile.</p>
          <a
            href="/connect"
            className="inline-block px-6 py-3 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            Connect Wallet
          </a>
        </div>
      </div>
    );
  }

  // Show loading while contract is being initialized
  if (!contract) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h1 className="text-4xl font-bold mb-4">Profile</h1>
          <p className="text-textSecondary">Initializing contract...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">👤 Profile</h1>
        <p className="text-textSecondary">Manage your stats and privacy settings</p>
      </div>

      {/* Account Info */}
      <div className="bg-surface border border-border rounded-lg p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Account</h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-textSecondary">Address</span>
            <span className="font-mono">{account && shortenAddress(account)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-textSecondary">Full Address</span>
            <span className="font-mono text-sm break-all">{account}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      {isLoadingStats ? (
        <div className="bg-surface border border-border rounded-lg p-6 mb-6">
          <p className="text-center text-textSecondary">Loading stats...</p>
        </div>
      ) : stats ? (
        <div className="bg-surface border border-border rounded-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Statistics</h2>
            <button
              onClick={loadStats}
              className="px-3 py-1 text-sm bg-secondary text-white rounded hover:opacity-90 transition-opacity"
            >
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-background p-4 rounded-lg">
              <p className="text-sm text-textSecondary mb-1">Games Played</p>
              <p className="text-3xl font-bold">{stats.totalGames}</p>
            </div>
            <div className="bg-background p-4 rounded-lg">
              <p className="text-sm text-textSecondary mb-1">Best Score</p>
              {decryptedStats.bestScore !== null ? (
                <p className="text-3xl font-bold text-primary">{decryptedStats.bestScore}</p>
              ) : (
                <p className="text-xl text-textSecondary">🔒 Encrypted</p>
              )}
            </div>
            <div className="bg-background p-4 rounded-lg">
              <p className="text-sm text-textSecondary mb-1">Total Score</p>
              {decryptedStats.totalScore !== null ? (
                <p className="text-3xl font-bold">{decryptedStats.totalScore}</p>
              ) : (
                <p className="text-xl text-textSecondary">🔒 Encrypted</p>
              )}
            </div>
            <div className="bg-background p-4 rounded-lg">
              <p className="text-sm text-textSecondary mb-1">Average Accuracy</p>
              {decryptedStats.avgAccuracy !== null ? (
                <p className="text-3xl font-bold">{decryptedStats.avgAccuracy.toFixed(1)}%</p>
              ) : (
                <p className="text-xl text-textSecondary">🔒 Encrypted</p>
              )}
            </div>
          </div>

          {decryptedStats.bestScore === null && (
            <button
              onClick={decryptStats}
              disabled={isDecrypting}
              className="w-full py-3 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isDecrypting ? "Decrypting..." : "🔓 Decrypt All Stats"}
            </button>
          )}
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-lg p-6 mb-6">
          <p className="text-center text-textSecondary">No stats available. Play your first game!</p>
        </div>
      )}

      {/* Privacy Settings */}
      {stats && (
        <div className="bg-surface border border-border rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Privacy Settings</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium mb-1">Public Profile</p>
              <p className="text-sm text-textSecondary">
                Allow other players to view your encrypted stats on the leaderboard
              </p>
            </div>
            <button
              onClick={togglePublicView}
              disabled={isTogglingPublic}
              className={`px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                stats.isPublicViewAllowed
                  ? "bg-success text-white"
                  : "bg-background border border-border"
              }`}
            >
              {isTogglingPublic ? "..." : stats.isPublicViewAllowed ? "Public 🔓" : "Private 🔒"}
            </button>
          </div>
          <div className="mt-4 p-4 bg-background rounded-lg">
            <p className="text-sm text-textSecondary">
              ℹ️ When public, other players can decrypt and view your stats on the leaderboard.
              Your data remains encrypted on-chain regardless of this setting.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-error bg-opacity-10 border border-error rounded-lg">
          <p className="text-error">{error.message}</p>
        </div>
      )}
    </div>
  );
}

