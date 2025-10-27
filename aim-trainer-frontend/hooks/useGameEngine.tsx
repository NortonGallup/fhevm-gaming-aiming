"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export interface Target {
  id: number;
  x: number;
  y: number;
  radius: number;
  spawnTime: number;
}

export interface GameStats {
  score: number;
  hits: number;
  shots: number;
  reactionTimes: number[];
  avgReactionTime: number;
  accuracy: string;
}

type GameMode = "classic" | "combo";
type GameState = "idle" | "playing" | "ended";

export function useGameEngine(
  mode: GameMode = "classic",
  canvasWidth: number = 800,
  canvasHeight: number = 600
) {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [shots, setShots] = useState(0);
  const [targets, setTargets] = useState<Target[]>([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [combo, setCombo] = useState(0);

  const targetTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const gameTimerRef = useRef<NodeJS.Timeout | null>(null);
  const gameStateRef = useRef<GameState>("idle");

  // Keep ref in sync with state
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  // Spawn target
  const spawnTarget = useCallback(() => {
    const minRadius = 20;
    const maxRadius = 50;
    const radius = minRadius + Math.random() * (maxRadius - minRadius);

    const target: Target = {
      id: Date.now(),
      x: radius + Math.random() * (canvasWidth - radius * 2),
      y: radius + Math.random() * (canvasHeight - radius * 2),
      radius,
      spawnTime: Date.now(),
    };

    setTargets([target]);

    // Remove target after timeout
    const timeout = 1000 + Math.random() * 1000; // 1-2 seconds
    targetTimeoutRef.current = setTimeout(() => {
      setTargets([]);
      // Use ref to get current state
      if (gameStateRef.current === "playing") {
        spawnTarget();
      }
    }, timeout);
  }, [canvasWidth, canvasHeight]);

  // Start game
  const startGame = useCallback(() => {
    setGameState("playing");
    setScore(0);
    setHits(0);
    setShots(0);
    setReactionTimes([]);
    setCombo(0);
    setTimeLeft(mode === "classic" ? 60 : 9999);
    spawnTarget();
  }, [mode, spawnTarget]);

  // Handle click
  const handleShoot = useCallback(
    (x: number, y: number) => {
      if (gameState !== "playing") return;

      setShots((s) => s + 1);

      const hitTarget = targets.find((t) => {
        const distance = Math.sqrt((t.x - x) ** 2 + (t.y - y) ** 2);
        return distance <= t.radius;
      });

      if (hitTarget) {
        const reactionTime = Date.now() - hitTarget.spawnTime;
        setHits((h) => h + 1);
        setReactionTimes((rt) => [...rt, reactionTime]);

        // Calculate score based on mode
        if (mode === "classic") {
          // Smaller targets = more points
          const baseScore = 10;
          const sizeBonus = Math.floor((50 - hitTarget.radius) / 5) * 2;
          setScore((s) => s + baseScore + sizeBonus);
        } else {
          // Combo mode
          setCombo((c) => c + 1);
          const multiplier = Math.min(Math.floor(combo / 5) + 1, 3);
          setScore((s) => s + 10 * multiplier);
        }

        // Clear timeout and spawn new target
        if (targetTimeoutRef.current) {
          clearTimeout(targetTimeoutRef.current);
        }
        setTargets([]);
        spawnTarget();
      } else {
        // Miss in combo mode ends the game
        if (mode === "combo" && shots > 0) {
          endGame();
        }
      }
    },
    [gameState, targets, mode, combo, shots, spawnTarget]
  );

  // End game
  const endGame = useCallback(() => {
    setGameState("ended");
    if (targetTimeoutRef.current) {
      clearTimeout(targetTimeoutRef.current);
    }
    if (gameTimerRef.current) {
      clearTimeout(gameTimerRef.current);
    }
    setTargets([]);
  }, []);

  // Game timer
  useEffect(() => {
    if (gameState === "playing" && mode === "classic" && timeLeft > 0) {
      gameTimerRef.current = setTimeout(() => {
        setTimeLeft((t) => t - 1);
      }, 1000);

      return () => {
        if (gameTimerRef.current) {
          clearTimeout(gameTimerRef.current);
        }
      };
    } else if (gameState === "playing" && mode === "classic" && timeLeft === 0) {
      endGame();
    }
  }, [gameState, timeLeft, mode, endGame]);

  // Calculate stats
  const avgReactionTime =
    reactionTimes.length > 0
      ? Math.round(reactionTimes.reduce((a, b) => a + b) / reactionTimes.length)
      : 0;

  const accuracy = shots > 0 ? ((hits / shots) * 100).toFixed(1) : "0.0";

  const stats: GameStats = {
    score,
    hits,
    shots,
    reactionTimes,
    avgReactionTime,
    accuracy,
  };

  return {
    gameState,
    stats,
    targets,
    timeLeft,
    combo,
    startGame,
    handleShoot,
    endGame,
  };
}

