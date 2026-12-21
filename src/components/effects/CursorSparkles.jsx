"use client";

import { useEffect, useRef } from "react";

/**
 * Global 60fps Canvas Magic Cursor Sparkle Trail
 */
export default function CursorSparkles() {
  const cursorCanvasRef = useRef(null);
  const cursorSparklesRef = useRef([]);
  const cursorRafRef = useRef(null);
  const lastCursorSpawnRef = useRef({ x: 0, y: 0, time: 0 });

  useEffect(() => {
    const canvas = cursorCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = ["#fb7185", "#fbbf24", "#fde047", "#f472b6", "#c084fc", "#7dd3fc", "#ffffff"];

    const drawSparkle = (s) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 3;

      if (s.kind === "star") {
        const r = s.size * (0.65 + s.life * 0.4);
        const inner = r * 0.25;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(inner, -inner, r, 0);
        ctx.quadraticCurveTo(inner, inner, 0, r);
        ctx.quadraticCurveTo(-inner, inner, -r, 0);
        ctx.quadraticCurveTo(-inner, -inner, 0, -r);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, s.size * 0.35 * s.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const renderSparkles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cursorSparklesRef.current.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.035;
        s.rot += s.vRot;
        s.life -= s.decay;
        if (s.life > 0) drawSparkle(s);
      });

      cursorSparklesRef.current = cursorSparklesRef.current.filter((s) => s.life > 0);
      if (cursorSparklesRef.current.length > 0) {
        cursorRafRef.current = requestAnimationFrame(renderSparkles);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        cursorRafRef.current = null;
      }
    };

    const spawnSparkles = (x, y, count = 2, burst = false) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = burst ? Math.random() * 2.2 + 0.6 : Math.random() * 0.9 + 0.25;
        cursorSparklesRef.current.push({
          x: x + (Math.random() - 0.5) * (burst ? 6 : 10),
          y: y + (Math.random() - 0.5) * (burst ? 6 : 10),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (burst ? 0.8 : 0.45),
          size: Math.random() * 2.8 + 1.8,
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.12,
          color: colors[Math.floor(Math.random() * colors.length)],
          kind: Math.random() > 0.32 ? "star" : "dot",
          life: 1,
          decay: burst ? Math.random() * 0.02 + 0.022 : Math.random() * 0.02 + 0.028
        });
      }
      if (cursorSparklesRef.current.length > 90) {
        cursorSparklesRef.current = cursorSparklesRef.current.slice(-90);
      }
      if (!cursorRafRef.current) {
        cursorRafRef.current = requestAnimationFrame(renderSparkles);
      }
    };

    const handleMove = (x, y) => {
      const now = performance.now();
      const dx = x - lastCursorSpawnRef.current.x;
      const dy = y - lastCursorSpawnRef.current.y;
      if (dx * dx + dy * dy >= 36 || now - lastCursorSpawnRef.current.time >= 26) {
        lastCursorSpawnRef.current = { x, y, time: now };
        spawnSparkles(x, y, 2, false);
      }
    };

    const onMouseMove = (e) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onPointerDown = (e) => {
      spawnSparkles(e.clientX, e.clientY, 7, true);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointerdown", onPointerDown);
      if (cursorRafRef.current) cancelAnimationFrame(cursorRafRef.current);
    };
  }, []);

  return <canvas ref={cursorCanvasRef} className="fixed inset-0 pointer-events-none z-[60]" />;
}
