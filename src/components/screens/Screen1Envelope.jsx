"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { triggerHaptic } from "@/utils/haptics";

export default function Screen1Envelope({
  recipientName,
  senderName = "Someone Special",
  birthdayDate = "Special Day",
  envelopeOpened,
  studioConfig = {},
  onOpenEnvelope,
  isExiting
}) {
  const cfg = {
    s1Stamp: true,
    s1FromTag: true,
    s1WaxSeal: true,
    s1ShakePeek: true,
    s1TimeGreeting: true,
    ...studioConfig
  };
  const [timeGreeting, setTimeGreeting] = useState("A tiny birthday surprise");
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });
  const [peekCount, setPeekCount] = useState(0);
  const [isWiggling, setIsWiggling] = useState(false);

  useEffect(() => {
    const hr = new Date().getHours();
    const msg =
      hr < 5
        ? "A midnight birthday surprise"
        : hr < 12
        ? "A sunny morning surprise"
        : hr < 17
        ? "A sweet afternoon surprise"
        : "A cozy evening surprise";
    queueMicrotask(() => setTimeGreeting(msg));
  }, []);

  const handlePeekShake = (e) => {
    e.stopPropagation();
    triggerHaptic(15);
    setPeekCount((c) => c + 1);
    setIsWiggling(true);
    setTimeout(() => setIsWiggling(false), 550);
  };

  return (
    <section className={`screen-section active visible ${isExiting ? "exiting" : ""} flex-col items-center text-center w-full relative`}>
      <p className="font-serif-display italic text-[#e56b81] text-base sm:text-lg tracking-wide mb-0.5">
        a little something <span className="not-italic text-amber-400">✦</span>
      </p>
      <h1 className="font-serif-display text-[34px] sm:text-[42px] leading-[1.08] font-semibold text-[#38282e] mb-2">
        There&apos;s<br />
        something <span className="italic text-[#e56b81]">for you.</span>
      </h1>
      <p className="text-xs sm:text-sm text-[#7c676e] max-w-[270px] mb-5 sm:mb-7">
        {cfg.s1TimeGreeting ? timeGreeting : "A tiny birthday surprise"}, made just for you.
      </p>

      {/* Envelope Stage with Warm Aura, Floating Petals, 3D Tilt & Vintage Stamp */}
      <div className="relative flex items-center justify-center mb-6 sm:mb-7">
        {/* Breathing Warm Aura */}
        <div
          className="absolute w-72 h-72 rounded-full pointer-events-none animate-pulse"
          style={{
            background: "radial-gradient(circle, rgba(251, 207, 232, 0.48) 0%, rgba(254, 240, 138, 0.22) 48%, rgba(255,255,255,0) 72%)"
          }}
        />

        {/* Floating Petals / Sparkles */}
        <span className="absolute -top-3 -left-3 text-pink-300 text-sm animate-float-gentle pointer-events-none select-none">🌸</span>
        <span className="absolute top-6 -right-4 text-amber-400 text-xs animate-twinkle pointer-events-none select-none">✦</span>
        <span className="absolute bottom-4 -left-4 text-rose-300 text-xs animate-twinkle pointer-events-none select-none" style={{ animationDelay: "0.7s" }}>💖</span>

        <div
          onClick={() => {
            triggerHaptic([15, 25, 15]);
            onOpenEnvelope();
          }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            setTilt({ rx: (-py * 10).toFixed(1), ry: (px * 10).toFixed(1), active: true });
          }}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0, active: false })}
          style={
            tilt.active && !envelopeOpened
              ? {
                  transform: `perspective(700px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.03)`,
                  transition: "transform 0.12s ease-out"
                }
              : undefined
          }
          className={`relative w-[255px] sm:w-[320px] cursor-pointer group animate-float-gentle transition-transform duration-500 ${
            envelopeOpened ? "scale-105" : ""
          } ${isWiggling ? "-rotate-3 scale-105" : ""}`}
          title="Tap to break seal & open envelope"
        >
          {/* Vintage Postage Stamp & Postmark */}
          {cfg.s1Stamp && (
            <div className="absolute -top-2.5 right-3 z-20 bg-[#fffdf7] border-2 border-dashed border-pink-300 rounded-md px-2 py-1 shadow-xs rotate-6 pointer-events-none">
              <p className="text-[8px] font-bold uppercase tracking-wider text-[#d9526b] leading-none">
                AIR MAIL 🎂
              </p>
              <p className="text-[7px] font-semibold text-[#7c676e] mt-0.5 leading-none">
                {birthdayDate}
              </p>
            </div>
          )}

          {/* Handwritten From Tag */}
          {cfg.s1FromTag && (
            <div className="absolute -top-2 left-3 z-20 bg-amber-50/95 border border-amber-200 rounded-full px-2.5 py-0.5 shadow-2xs -rotate-3 pointer-events-none">
              <span className="text-[9px] font-serif-display italic font-semibold text-amber-900">
                From: {senderName} 💌
              </span>
            </div>
          )}

          {/* Peek Confetti Hearts */}
          {peekCount > 0 && (
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap bg-white/95 border border-pink-200 px-3 py-1 rounded-full shadow-md text-[10px] font-bold text-[#e56b81] animate-bounce pointer-events-none">
              💖 Something sweet is waiting inside!
            </div>
          )}

          <Image
            src="/latter1.webp"
            alt="Birthday Surprise Envelope"
            width={360}
            height={260}
            priority
            className="w-full h-auto drop-shadow-[0_18px_32px_rgba(148,96,110,0.22)] select-none"
          />

          {/* Interactive Glossy Wax Seal */}
          {cfg.s1WaxSeal && (
            <div
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full wax-seal-badge flex items-center justify-center text-white text-sm shadow-lg transition-all duration-300 ${
                envelopeOpened ? "scale-0 opacity-0" : "group-hover:scale-110"
              }`}
            >
              ♥
            </div>
          )}

          <div className="absolute bottom-4 inset-x-0 text-center pointer-events-none">
            <span className="font-serif-display italic text-xs sm:text-sm text-[#e56b81] bg-white/85 px-3 py-1 rounded-full shadow-sm backdrop-blur-xs border border-pink-100">
              For {recipientName} ✨
            </span>
          </div>
        </div>
      </div>

      {/* Primary Open Pill + Shake to Peek */}
      <div className="flex flex-col items-center gap-2.5">
        <button
          onClick={() => {
            triggerHaptic([15, 25, 15]);
            onOpenEnvelope();
          }}
          className="btn-surprise-pill group cursor-pointer"
          title="Click to open your surprise"
        >
          <div className="btn-surprise-stitch" />
          <div className="btn-surprise-orb relative z-10">
            <svg className="w-5 h-5 text-white drop-shadow-[0_1px_1px_rgba(150,20,50,0.25)]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </div>
          <span className="font-sans font-bold text-white text-base sm:text-lg tracking-wide drop-shadow-[0_1px_2px_rgba(160,30,65,0.35)] px-1 sm:px-2 relative z-10">
            Open your surprise
          </span>
          <div className="relative flex items-center justify-center shrink-0 w-8 h-8 mr-1 z-10">
            <svg className="w-6 h-6 sm:w-7 sm:h-7 drop-shadow-[0_1px_3px_rgba(230,130,40,0.4)] group-hover:rotate-12 transition-transform duration-300" viewBox="0 0 24 24" fill="url(#btnGoldenStarGrad)">
              <defs>
                <linearGradient id="btnGoldenStarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#ea580c" />
                </linearGradient>
              </defs>
              <path d="M12 1.5L14.7 9.3L22.5 12L14.7 14.7L12 22.5L9.3 14.7L1.5 12L9.3 9.3L12 1.5Z"/>
            </svg>
            <svg className="w-3.5 h-3.5 text-[#fef08a] absolute -top-1 -left-1 drop-shadow-xs" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L13.8 8.2L20 10L13.8 11.8L12 18L10.2 11.8L4 10L10.2 8.2L12 2Z"/>
            </svg>
          </div>
        </button>

        {cfg.s1ShakePeek && (
          <button
            type="button"
            onClick={handlePeekShake}
            className="px-3 py-1 rounded-full bg-white/80 hover:bg-white border border-pink-200/80 text-[11px] font-semibold text-[#7c676e] shadow-2xs cursor-pointer transition-all hover:scale-105"
          >
            👀 Shake to peek inside
          </button>
        )}
      </div>
    </section>
  );
}
