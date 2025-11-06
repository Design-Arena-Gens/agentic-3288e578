"use client";

import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
};

export interface ParticleCanvasHandle {
  burst: (position: { x: number; y: number }, palette?: string[]) => void;
}

const palettes = [
  ["#ff71ce", "#b967ff", "#01cdfe", "#05ffa1"],
  ["#ff9a8b", "#fecfef", "#fe99c0", "#f6f0c4"],
  ["#6ef3a5", "#54d8ff", "#c76bff", "#ffe76d"],
  ["#ffd166", "#06d6a0", "#118ab2", "#ef476f"]
];

export const ParticleBurstCanvas = forwardRef<ParticleCanvasHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const frameRef = useRef<number>();

  useImperativeHandle(ref, () => ({
    burst({ x, y }, palette) {
      const colors = palette ?? palettes[Math.floor(Math.random() * palettes.length)];
      const particles: Particle[] = [];
      for (let i = 0; i < 42; i += 1) {
        const angle = (Math.PI * 2 * i) / 42 + Math.random() * 0.3;
        const speed = 90 + Math.random() * 130;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color: colors[i % colors.length]
        });
      }
      particlesRef.current = particlesRef.current.concat(particles);
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const { clientWidth, clientHeight } = canvas;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = clientWidth * dpr;
      canvas.height = clientHeight * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };

    resize();
    let lastTime = performance.now();

    const loop = (time: number) => {
      const delta = Math.min(0.03, (time - lastTime) / 1000);
      lastTime = time;
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      particlesRef.current = particlesRef.current
        .map((particle) => {
          const friction = 0.9;
          const nx = particle.x + particle.vx * delta;
          const ny = particle.y + particle.vy * delta;
          const nvx = particle.vx * friction;
          const nvy = particle.vy * friction + 40 * delta;
          const life = particle.life - delta * 0.9;
          return { ...particle, x: nx, y: ny, vx: nvx, vy: nvy, life };
        })
        .filter((particle) => particle.life > 0);

      particlesRef.current.forEach((particle) => {
        const alpha = Math.max(0, particle.life);
        ctx.beginPath();
        ctx.fillStyle = `${particle.color}${Math.floor(alpha * 255)
          .toString(16)
          .padStart(2, "0")}`;
        ctx.arc(particle.x, particle.y, 4 * alpha + 1, 0, Math.PI * 2);
        ctx.fill();
      });

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="particle-canvas" />;
});

ParticleBurstCanvas.displayName = "ParticleBurstCanvas";
