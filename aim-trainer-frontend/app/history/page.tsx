"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@/hooks/wallet/useWallet";
import { useFHEAimTrainer } from "@/hooks/useFHEAimTrainer";

interface GameRecord {
  timestamp: number;
  mode: number;
  score: bigint;
  hits: bigint;
  shots: bigint;
  avgReactionTime: bigint;
}

interface DecryptedRecord {
  timestamp: number;
  mode: number;
  score: number | null;
  hits: number | null;
  shots: number | null;
  avgReactionTime: number | null;
}

export default function HistoryPage() {
  const { isConnected, account } = useWallet();
  const { contract, getGameHistory, allowGameRecord, decryptBatch, error } = useFHEAimTrainer();
  const [history, setHistory] = useState<GameRecord[]>([]);
  const [decryptedHistory, setDecryptedHistory] = useState<DecryptedRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);

  useEffect(() => {
    if (isConnected && account && contract) {
      loadHistory();
    }
  }, [isConnected, account, contract]);

  const loadHistory = async () => {
    if (!account) return;
    setIsLoading(true);
    try {
      const records = await getGameHistory(account);
      setHistory(records);
      // Initialize decrypted history with null values
      setDecryptedHistory(
        records.map((record: GameRecord) => ({
          timestamp: Number(record.timestamp),
          mode: Number(record.mode),
          score: null,
          hits: null,
          shots: null,
          avgReactionTime: null,
        }))
      );
    } catch (err) {
      console.error("Failed to load game history:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const decryptRecord = async (index: number) => {
    if (index < 0 || index >= history.length) return;
    setIsDecrypting(true);
    try {
      const record = history[index];
      
      // First, grant permission to decrypt this record
      console.log("📝 Step 1: Granting decryption permission for record", index);
      await allowGameRecord(index);
      
      // Then decrypt all 4 fields at once (only 1 signature needed!)
      const handles = [
        record.score.toString(),
        record.hits.toString(),
        record.shots.toString(),
        record.avgReactionTime.toString(),
      ];

      console.log("🔓 Step 2: Decrypting record", index + 1, "with batch decryption");
      const results = await decryptBatch(handles);

      // Check if any decryption failed (returns null)
      const hasFailures = Object.values(results).some(v => v === null);
      
      if (hasFailures) {
        console.warn("⚠️ Some fields could not be decrypted - this may be old data from a previous contract deployment");
        alert("⚠️ This game record cannot be decrypted. It may be from a previous contract deployment.\n\nPlease clear history and play new games.");
        return;
      }

      setDecryptedHistory((prev) => {
        const updated = [...prev];
        updated[index] = {
          timestamp: Number(record.timestamp),
          mode: Number(record.mode),
          score: results[handles[0]] !== null ? Number(results[handles[0]]) : null,
          hits: results[handles[1]] !== null ? Number(results[handles[1]]) : null,
          shots: results[handles[2]] !== null ? Number(results[handles[2]]) : null,
          avgReactionTime: results[handles[3]] !== null ? Number(results[handles[3]]) : null,
        };
        return updated;
      });

      console.log("✅ Record decrypted successfully");
    } catch (err: any) {
      console.error("Failed to decrypt record:", err);
      
      // Check if it's an authorization error
      if (err?.message?.includes("not authorized")) {
        alert("⚠️ Cannot decrypt this record - it was created with a different contract.\n\n" +
              "This happens when the contract is redeployed. Please clear your history and start new games.");
      } else {
        alert("❌ Failed to decrypt record. Please try again or clear history.");
      }
    } finally {
      setIsDecrypting(false);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  const getModeName = (mode: number) => {
    return mode === 0 ? "Classic" : "Combo Challenge";
  };

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h1 className="text-4xl font-bold mb-4">Game History</h1>
          <p className="text-textSecondary mb-4">Please connect your wallet to view your history.</p>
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
          <h1 className="text-4xl font-bold mb-4">Game History</h1>
          <p className="text-textSecondary">Initializing contract...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">📜 Game History</h1>
        <button
          onClick={loadHistory}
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
          <p className="text-textSecondary">Loading your game history...</p>
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-textSecondary">No games played yet. Start your first game!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {decryptedHistory.map((record, index) => {
            const accuracy = record.hits !== null && record.shots !== null && record.shots > 0
              ? ((record.hits / record.shots) * 100).toFixed(1)
              : "N/A";

            return (
              <div
                key={index}
                className="bg-surface border border-border rounded-lg p-6 hover:border-primary transition-colors"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold">
                      {getModeName(record.mode)}
                    </h3>
                    <p className="text-sm text-textSecondary">
                      {formatDate(record.timestamp)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-primary">
                      Game #{history.length - index}
                    </span>
                  </div>
                </div>

                {record.score !== null ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-background p-4 rounded-lg">
                      <p className="text-sm text-textSecondary mb-1">Score</p>
                      <p className="text-2xl font-bold text-primary">{record.score}</p>
                    </div>
                    <div className="bg-background p-4 rounded-lg">
                      <p className="text-sm text-textSecondary mb-1">Accuracy</p>
                      <p className="text-2xl font-bold">{accuracy}%</p>
                    </div>
                    <div className="bg-background p-4 rounded-lg">
                      <p className="text-sm text-textSecondary mb-1">Hits / Shots</p>
                      <p className="text-2xl font-bold">
                        {record.hits} / {record.shots}
                      </p>
                    </div>
                    <div className="bg-background p-4 rounded-lg">
                      <p className="text-sm text-textSecondary mb-1">Avg. Reaction</p>
                      <p className="text-2xl font-bold">{record.avgReactionTime}ms</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-background p-4 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <span className="text-textSecondary">🔒 Encrypted Data</span>
                    </div>
                    <button
                      onClick={() => decryptRecord(index)}
                      disabled={isDecrypting}
                      className="px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      {isDecrypting ? "Decrypting..." : "Decrypt"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

