"use client";

import { useEffect, useRef } from "react";
import type { Target } from "@/hooks/useGameEngine";

interface GameCanvasProps {
  targets: Target[];
  onShoot: (x: number, y: number) => void;
  width?: number;
  height?: number;
}

export function GameCanvas({
  targets,
  onShoot,
  width = 800,
  height = 600,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Render targets
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background grid
    ctx.strokeStyle = "rgba(100, 116, 139, 0.1)";
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 50) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let i = 0; i < height; i += 50) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }

    // Draw targets (bullseye style)
    targets.forEach((target) => {
      // Outer ring (primary color)
      ctx.fillStyle = "#10B981";
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius, 0, 2 * Math.PI);
      ctx.fill();

      // Middle ring (white)
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius * 0.6, 0, 2 * Math.PI);
      ctx.fill();

      // Inner ring (secondary color)
      ctx.fillStyle = "#84CC16";
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius * 0.3, 0, 2 * Math.PI);
      ctx.fill();

      // Center dot (accent color)
      ctx.fillStyle = "#EAB308";
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.radius * 0.1, 0, 2 * Math.PI);
      ctx.fill();
    });
  }, [targets, width, height]);

  // Handle click
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    onShoot(x, y);

    // Visual feedback - create ripple effect
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.strokeStyle = "#10B981";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 2 * Math.PI);
      ctx.stroke();

      // Fade out ripple
      setTimeout(() => {
        // Will be cleared on next render
      }, 100);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onClick={handleCanvasClick}
      className="border-2 border-primary rounded-lg cursor-crosshair bg-surface shadow-lg"
      style={{ maxWidth: "100%", height: "auto" }}
    />
  );
}

