"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { cn } from "@/lib/utils";

type Point = {
  x: number;
  y: number;
  depth: number; // 0 (far, slow, tiny) .. 1 (near, faster, larger)
  radius: number;
  speedX: number;
  speedY: number;
  isAccent: boolean;
};

const POINT_COUNT = 70;
const ACCENT_RATIO = 0.08;
const LINK_DISTANCE = 90;

function createPoints(width: number, height: number): Point[] {
  return Array.from({ length: POINT_COUNT }, () => {
    const depth = Math.random();
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      depth,
      radius: 0.6 + depth * 1.2,
      speedX: (Math.random() - 0.5) * (0.06 + depth * 0.12),
      speedY: (Math.random() - 0.5) * (0.04 + depth * 0.08),
      isAccent: Math.random() < ACCENT_RATIO,
    };
  });
}

/**
 * Restrained canvas star/data-field: mostly tiny neutral-grey points drifting very slowly, a
 * small number of muted-orange points, occasional faint connecting lines between close points.
 * Technical atmosphere, not a content layer — kept to the hero only, inert under reduced motion,
 * paused whenever the tab isn't visible, cleanly cancelled on unmount.
 */
export function StarField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let points: Point[] = [];
    let rafId = 0;
    let scrollOffset = 0;
    let running = true;

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      points = createPoints(width, height);
    }

    function handleScroll() {
      scrollOffset = window.scrollY * 0.02;
    }

    function draw() {
      if (!running) return;
      ctx!.clearRect(0, 0, width, height);

      for (const p of points) {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }

      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y - scrollOffset * (a.depth - b.depth);
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINK_DISTANCE) {
            ctx!.strokeStyle = `rgba(166,162,154,${0.08 * (1 - dist / LINK_DISTANCE)})`;
            ctx!.lineWidth = 0.5;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y - scrollOffset * a.depth);
            ctx!.lineTo(b.x, b.y - scrollOffset * b.depth);
            ctx!.stroke();
          }
        }
      }

      for (const p of points) {
        const y = p.y - scrollOffset * p.depth;
        ctx!.fillStyle = p.isAccent
          ? `rgba(255,90,54,${0.35 + p.depth * 0.25})`
          : `rgba(166,162,154,${0.25 + p.depth * 0.35})`;
        ctx!.beginPath();
        ctx!.arc(p.x, y, p.radius, 0, Math.PI * 2);
        ctx!.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    function handleVisibility() {
      if (document.visibilityState === "hidden") {
        running = false;
        cancelAnimationFrame(rafId);
      } else if (!running) {
        running = true;
        rafId = requestAnimationFrame(draw);
      }
    }

    resize();
    rafId = requestAnimationFrame(draw);

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    />
  );
}
