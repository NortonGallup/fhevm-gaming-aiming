"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWallet } from "@/hooks/wallet/useWallet";
import { useFHEAimTrainer } from "@/hooks/useFHEAimTrainer";
import { useGameEngine } from "@/hooks/useGameEngine";
import { GameCanvas } from "@/components/GameCanvas";
import { WalletConnect } from "@/components/WalletConnect";

export default function Playground() {
  const router = useRouter();
  const { isConnected, chainId } = useWallet();
  const { submitGameResult, isSubmitting } = useFHEAimTrainer();
  const {
    gameState,
    stats,
    targets,
    timeLeft,
    combo,
    startGame,
    handleShoot,
  } = useGameEngine("classic", 800, 600);

  const [showWalletConnect, setShowWalletConnect] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);

  const handleSubmitScore = async () => {
    if (!isConnected) {
      setShowWalletConnect(true);
      return;
    }

    try {
      const hash = await submitGameResult({
        mode: 0, // Classic mode
        score: stats.score,
        hits: stats.hits,
        shots: stats.shots,
        avgReactionTime: stats.avgReactionTime,
      });
      
      setTxHash(hash);
    } catch (err) {
      console.error("Failed to submit score:", err);
      alert("Failed to submit score. Please try again.");
    }
  };

  return (
    <main className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="p-4 border-b border-border">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-primary hover:underline">
            ← Back to Home
          </Link>
          {isConnected ? (
            <div className="flex items-center space-x-4">
              <span className="text-sm text-textSecondary">
                Network: {chainId === 31337 ? "Localhost" : "Sepolia"}
              </span>
              <span className="w-2 h-2 bg-success rounded-full"></span>
            </div>
          ) : (
            <button
              onClick={() => setShowWalletConnect(true)}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90"
            >
              Connect Wallet
            </button>
          )}
        </div>
      </nav>

      {/* Game Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <h1 className="text-4xl font-bold mb-2 text-primary">
          FHE Aim Trainer
        </h1>
        <p className="text-textSecondary mb-8">
          Classic Mode - 60 seconds
        </p>

        {/* Game Stats */}
        {gameState !== "idle" && (
          <div className="mb-4 flex gap-8 text-center">
            <div>
              <p className="text-sm text-textSecondary">Score</p>
              <p className="text-2xl font-bold text-primary">{stats.score}</p>
            </div>
            <div>
              <p className="text-sm text-textSecondary">Accuracy</p>
              <p className="text-2xl font-bold">{stats.accuracy}%</p>
            </div>
            <div>
              <p className="text-sm text-textSecondary">Time Left</p>
              <p className="text-2xl font-bold">{timeLeft}s</p>
            </div>
          </div>
        )}

        {/* Game Canvas */}
        <div className="mb-6">
          {gameState === "idle" ? (
            <div className="w-[800px] h-[600px] max-w-full border-2 border-border rounded-lg flex items-center justify-center bg-surface">
              <div className="text-center space-y-4">
                <p className="text-xl text-textSecondary">
                  Ready to test your aim?
                </p>
                <p className="text-sm text-textSecondary max-w-md">
                  Click on targets as they appear. Smaller targets = more points!
                </p>
                <button
                  onClick={startGame}
                  className="px-8 py-4 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
                >
                  Start Game
                </button>
              </div>
            </div>
          ) : gameState === "playing" ? (
            <GameCanvas
              targets={targets}
              onShoot={handleShoot}
              width={800}
              height={600}
            />
          ) : (
            <div className="w-[800px] h-[600px] max-w-full border-2 border-primary rounded-lg flex items-center justify-center bg-surface">
              <div className="text-center space-y-6 p-8">
                <h2 className="text-3xl font-bold">Game Over!</h2>
                
                <div className="space-y-3">
                  <div className="text-6xl font-bold text-primary">
                    {stats.score}
                  </div>
                  <p className="text-sm text-textSecondary">points</p>
                </div>

                <div className="grid grid-cols-3 gap-6 max-w-md mx-auto text-center">
                  <div>
                    <p className="text-2xl font-bold">{stats.accuracy}%</p>
                    <p className="text-xs text-textSecondary">Accuracy</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.hits}/{stats.shots}</p>
                    <p className="text-xs text-textSecondary">Hits</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.avgReactionTime}ms</p>
                    <p className="text-xs text-textSecondary">Avg Time</p>
                  </div>
                </div>

                {txHash && (
                  <div className="p-4 bg-success bg-opacity-10 border border-success rounded-lg">
                    <p className="text-sm text-success mb-2">
                      ✅ Score submitted successfully!
                    </p>
                    <p className="text-xs text-textSecondary font-mono break-all">
                      {txHash}
                    </p>
                  </div>
                )}

                <div className="flex gap-4 justify-center mt-6">
                  <button
                    onClick={startGame}
                    className="px-6 py-3 bg-surface border-2 border-primary text-primary rounded-lg font-semibold hover:bg-primary hover:text-white transition-all"
                  >
                    Play Again
                  </button>
                  <button
                    onClick={handleSubmitScore}
                    disabled={isSubmitting || !!txHash}
                    className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? "Submitting..." : txHash ? "Submitted ✓" : "Submit Score"}
                  </button>
                </div>

                {!isConnected && (
                  <p className="text-sm text-textSecondary">
                    Connect your wallet to submit scores
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="max-w-2xl text-center space-y-2">
          <p className="text-sm text-textSecondary">
            🎯 Click on targets as they appear
          </p>
          <p className="text-sm text-textSecondary">
            🔒 Your scores are encrypted on-chain with FHEVM
          </p>
        </div>
      </div>

      {/* Wallet Connect Modal */}
      {showWalletConnect && (
        <WalletConnect onClose={() => setShowWalletConnect(false)} />
      )}
    </main>
  );
}
