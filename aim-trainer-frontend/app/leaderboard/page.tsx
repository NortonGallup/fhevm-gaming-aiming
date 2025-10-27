"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@/hooks/wallet/useWallet";
import { useFHEAimTrainer } from "@/hooks/useFHEAimTrainer";

interface LeaderboardEntry {
  address: string;
  totalScore: bigint;
  bestScore: bigint;
  totalHits: bigint;
  totalShots: bigint;
  gamesPlayed: number;
  isPublic: boolean;
}

export default function LeaderboardPage() {
  const { isConnected, account } = useWallet();
  const { contract, getLeaderboardData, decryptBatch, error } = useFHEAimTrainer();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptedScores, setDecryptedScores] = useState<Map<string, number>>(new Map());

  // Load leaderboard data
  useEffect(() => {
    if (isConnected && contract) {
      loadLeaderboard();
    }
  }, [isConnected, contract]);

  const loadLeaderboard = async () => {
    setIsLoading(true);
    try {
      const data = await getLeaderboardData();
      const entries: LeaderboardEntry[] = [];
      for (let i = 0; i < data.players.length; i++) {
        entries.push({
          address: data.players[i],
          totalScore: data.totalScores[i],
          bestScore: data.bestScores[i],
          totalHits: data.totalHits[i],
          totalShots: data.totalShots[i],
          gamesPlayed: Number(data.gamesPlayed[i]),
          isPublic: data.isPublic[i],
        });
      }
      setLeaderboard(entries);
    } catch (err) {
      console.error("Failed to load leaderboard:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const decryptScore = async (address: string, encryptedHandle: bigint) => {
    setIsDecrypting(true);
    try {
      // Use batch decrypt even for single value (reuses signature)
      const results = await decryptBatch([encryptedHandle.toString()]);
      const decrypted = results[encryptedHandle.toString()];
      if (decrypted !== null) {
        setDecryptedScores((prev) => new Map(prev).set(address, Number(decrypted)));
      }
    } catch (err) {
      console.error("Failed to decrypt score:", err);
    } finally {
      setIsDecrypting(false);
    }
  };

  const shortenAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h1 className="text-4xl font-bold mb-4">Leaderboard</h1>
          <p className="text-textSecondary mb-4">Please connect your wallet to view the leaderboard.</p>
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
          <h1 className="text-4xl font-bold mb-4">Leaderboard</h1>
          <p className="text-textSecondary">Initializing contract...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">🏆 Leaderboard</h1>
        <button
          onClick={loadLeaderboard}
          disabled={isLoading}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isLoading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-error bg-opacity-10 border border-error rounded-lg">
          <p className="text-error">{error.message}</p>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-textSecondary">Loading leaderboard...</p>
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-textSecondary">No players yet. Be the first to play!</p>
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-background">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold">Rank</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Player</th>
                <th className="px-6 py-4 text-right text-sm font-semibold">Games</th>
                <th className="px-6 py-4 text-right text-sm font-semibold">Best Score</th>
                <th className="px-6 py-4 text-right text-sm font-semibold">Total Score</th>
                <th className="px-6 py-4 text-right text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {leaderboard.map((entry, index) => {
                const isOwnEntry = entry.address.toLowerCase() === account?.toLowerCase();
                const decryptedScore = decryptedScores.get(entry.address);

                return (
                  <tr
                    key={entry.address}
                    className={isOwnEntry ? "bg-primary bg-opacity-5" : ""}
                  >
                    <td className="px-6 py-4">
                      <span className="text-2xl font-bold">
                        {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `#${index + 1}`}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono">
                          {shortenAddress(entry.address)}
                        </span>
                        {isOwnEntry && (
                          <span className="px-2 py-1 bg-primary text-white text-xs rounded">
                            You
                          </span>
                        )}
                        {entry.isPublic && (
                          <span className="text-success" title="Public stats">🔓</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">{entry.gamesPlayed}</td>
                    <td className="px-6 py-4 text-right">
                      {decryptedScore !== undefined ? (
                        <span className="font-bold text-primary">{decryptedScore}</span>
                      ) : (
                        <span className="text-textSecondary">🔒 Encrypted</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-textSecondary">🔒 Encrypted</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {(isOwnEntry || entry.isPublic) && decryptedScore === undefined && (
                        <button
                          onClick={() => decryptScore(entry.address, entry.bestScore)}
                          disabled={isDecrypting}
                          className="px-3 py-1 bg-secondary text-white text-sm rounded hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                          {isDecrypting ? "..." : "Decrypt"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-8 p-6 bg-surface border border-border rounded-lg">
        <h3 className="text-lg font-semibold mb-3">ℹ️ About Encrypted Leaderboards</h3>
        <ul className="space-y-2 text-sm text-textSecondary">
          <li>• All scores are stored encrypted on-chain using FHEVM</li>
          <li>• Players can decrypt their own scores anytime</li>
          <li>• Set your profile to public to allow others to view your scores</li>
          <li>• Rankings are updated in real-time based on decrypted values</li>
        </ul>
      </div>
    </div>
  );
}
