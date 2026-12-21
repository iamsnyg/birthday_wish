"use client";

import { useState } from "react";
import Image from "next/image";
import { triggerHaptic } from "@/utils/haptics";

export default function Screen2DarkRoom({
  recipientName = "You",
  bulbLit,
  studioConfig = {},
  onTurnOnLights,
  isExiting
}) {
  const showConstellation = studioConfig.s2Constellation !== false;
  const showMoon = studioConfig.s2MoonSecret !== false;
  const showBulb = studioConfig.s2Bulb !== false;
  const showSleepyTeddy = studioConfig.s2SleepyTeddy !== false;
  const [moonSecretFound, setMoonSecretFound] = useState(false);
  const [constellationLit, setConstellationLit] = useState(false);
  const [caughtFireflies, setCaughtFireflies] = useState([]);
  return (
    <section className={`screen-section active visible ${isExiting ? "exiting" : ""} flex-col items-center justify-between text-center w-full min-h-[76dvh] relative py-4 z-10`}>
      {/* Hidden Firefly Catcher Mini-Game */}
      {[
        { id: "f1", pos: "top-28 left-6" },
        { id: "f2", pos: "top-40 right-8" },
        { id: "f3", pos: "bottom-28 right-12" }
      ].map((f) =>
        !caughtFireflies.includes(f.id) ? (
          <button
            key={f.id}
            type="button"
            onClick={() => {
              triggerHaptic(14);
              setCaughtFireflies((prev) => [...prev, f.id]);
            }}
            title="Catch the firefly!"
            className={`absolute ${f.pos} z-20 w-6 h-6 rounded-full bg-amber-300/25 flex items-center justify-center text-amber-200 text-xs animate-float-gentle cursor-pointer hover:scale-125 transition-transform`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#fde047]" />
          </button>
        ) : null
      )}
      {caughtFireflies.length > 0 && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 px-2.5 py-0.5 rounded-full bg-[#252136]/90 border border-amber-300/40 text-[10px] font-semibold text-amber-200 pointer-events-none">
          ✨ Fireflies caught: {caughtFireflies.length}/3
        </div>
      )}

      {/* Hanging Vintage Edison Bulb & Pull-Chain */}
      {showBulb && (
        <div
          onClick={onTurnOnLights}
          className="absolute -top-6 left-3 sm:left-6 animate-sway z-20 cursor-pointer group"
          title="Click to turn on the light"
        >
        <svg className="w-20 h-44 overflow-visible" viewBox="0 0 80 175" fill="none">
          <defs>
            <radialGradient id="bulbAuraGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="28%" stopColor="#fef08a" stopOpacity="0.7" />
              <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.22" />
              <stop offset="92%" stopColor="#f59e0b" stopOpacity="0" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="brassCapGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#78716c" />
              <stop offset="35%" stopColor="#d6d3d1" />
              <stop offset="70%" stopColor="#a8a29e" />
              <stop offset="100%" stopColor="#44403c" />
            </linearGradient>
            <linearGradient id="brassCapLitGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="35%" stopColor="#fde68a" />
              <stop offset="70%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
            <radialGradient id="glassLitGrad" cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#fef08a" />
              <stop offset="85%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
          </defs>

          <line x1="40" y1="0" x2="40" y2="86" stroke="#78716c" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="40" y1="0" x2="40" y2="86" stroke="#a8a29e" strokeWidth="1" strokeDasharray="3 3" />

          <line x1="50" y1="98" x2="50" y2="132" stroke="#a8a29e" strokeWidth="1.1" strokeDasharray="1.5 1.5" />
          <circle cx="50" cy="135" r="2.8" fill={bulbLit ? "#fde047" : "#9ca3af"} stroke="#57534e" strokeWidth="0.8" />

          <path
            d="M 31 84 Q 40 80 49 84 L 50 98 H 30 Z"
            fill={bulbLit ? "url(#brassCapLitGrad)" : "url(#brassCapGrad)"}
            stroke="#44403c"
            strokeWidth="1"
          />
          <rect x="32" y="98" width="16" height="6" rx="2" fill={bulbLit ? "#d97706" : "#3f3f46"} stroke="#52525b" strokeWidth="0.9" />

          <circle
            cx="40"
            cy="124"
            r="64"
            fill="url(#bulbAuraGlow)"
            className={`transition-all duration-500 ${bulbLit ? "opacity-100 scale-110" : "opacity-0 scale-50"}`}
            style={{ transformOrigin: "40px 124px" }}
          />

          {bulbLit && (
            <g className="animate-bulb-rays pointer-events-none">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="40"
                  y1="96"
                  x2="40"
                  y2="84"
                  stroke="#fde047"
                  strokeWidth="2"
                  strokeLinecap="round"
                  transform={`rotate(${deg} 40 124)`}
                  opacity="0.85"
                />
              ))}
            </g>
          )}

          <path
            d="M 33 104 H 47 C 55 110 59 117 59 125 C 59 135.5 50.5 144 40 144 C 29.5 144 21 135.5 21 125 C 21 117 25 110 33 104 Z"
            fill={bulbLit ? "url(#glassLitGrad)" : "#2e2a3f"}
            stroke={bulbLit ? "#fef08a" : "#645e7d"}
            strokeWidth="1.5"
            className="transition-all duration-300"
          />

          <path
            d="M 27 118 C 25 124, 26 130, 30 135"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            opacity={bulbLit ? "0.7" : "0.22"}
          />

          <path
            d="M 36 104 V 120 C 36 124, 40 126, 40 122 C 40 126, 44 124, 44 120 V 104"
            fill="none"
            stroke={bulbLit ? "#ffffff" : "#8b83a8"}
            strokeWidth={bulbLit ? "2.2" : "1.4"}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-all duration-200"
          />
        </svg>
      </div>
      )}

      {/* Interactive Constellation Name Sky */}
      {showConstellation && (
      <button
        type="button"
        onClick={() => {
          setConstellationLit((prev) => !prev);
          triggerHaptic(12);
        }}
        title="Tap the stars to connect the constellation"
        className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center cursor-pointer group focus:outline-none"
      >
        <svg className="w-28 h-12 overflow-visible" viewBox="0 0 120 48">
          <polyline
            points="18,32 42,14 60,26 82,10 104,28"
            fill="none"
            stroke="#fde047"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            className={`transition-opacity duration-500 ${constellationLit ? "opacity-90" : "opacity-25 group-hover:opacity-60"}`}
          />
          {[
            [18, 32],
            [42, 14],
            [60, 26],
            [82, 10],
            [104, 28]
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={constellationLit ? 3 : 2}
              fill={constellationLit ? "#fef08a" : "#e2e8f0"}
              className="animate-twinkle"
              style={{ animationDelay: `${idx * 0.25}s` }}
            />
          ))}
        </svg>
        {constellationLit && (
          <span className="text-[10px] font-serif-display italic text-amber-200/95 -mt-1 tracking-wide">
            ✦ Written in the stars for {recipientName} ✦
          </span>
        )}
      </button>
      )}

      {/* Sleeping Moon with Breathing Moonlight Halo + Secret Easter Egg */}
      {showMoon && (
      <button
        type="button"
        onClick={() => {
          setMoonSecretFound((prev) => !prev);
          triggerHaptic(15);
        }}
        title="Tap the moon for a midnight secret"
        className="absolute -top-2 right-2 sm:right-4 w-28 sm:w-34 animate-float-slow z-20 cursor-pointer focus:outline-none"
      >
        <div className="absolute inset-0 bg-amber-300/30 blur-2xl rounded-full scale-125 animate-moon-halo pointer-events-none" />
        <Image
          src="/moon1.webp"
          alt="Sleeping Moon"
          width={140}
          height={140}
          className="w-full h-auto drop-shadow-[0_12px_24px_rgba(246,198,103,0.35)] select-none relative z-10"
        />
        {moonSecretFound && (
          <div className="absolute -bottom-8 right-0 whitespace-nowrap bg-[#252136]/95 border border-amber-300/60 text-amber-200 text-[10px] font-semibold px-2.5 py-1 rounded-full shadow-lg animate-bounce z-30">
            🌙 Pssst! Midnight magic unlocked ✨
          </div>
        )}
      </button>
      )}

      {/* Central Narrative */}
      <div className="my-auto pt-16 pb-8 px-2 z-10">
        <p className="font-serif-display italic text-[#f6cf76] text-2xl mb-2 tracking-wide">
          Shhh...
        </p>
        <h2 className="font-serif-display text-[36px] sm:text-[40px] leading-[1.12] font-semibold text-white mb-3">
          The room is<br />waiting for you.
        </h2>
        <p className="text-xs sm:text-sm text-[#a69eb8] mb-8">
          Someone left the lights off on purpose.
        </p>

        <button
          onClick={onTurnOnLights}
          disabled={bulbLit}
          className="btn-glass-gold px-7 py-3.5 text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-90"
        >
          <span>{bulbLit ? "Lighting up the room..." : "Turn on the lights"}</span>
          <span>{bulbLit ? "💡" : "✨"}</span>
        </button>
      </div>

      {/* Sleepy Teddy with Gentle Breathing Animation */}
      {showSleepyTeddy && (
      <div className="self-start -ml-2 mt-2 w-32 sm:w-36 animate-sleep-breath relative z-10">
        <div className="absolute -top-4 right-2 flex flex-col items-center pointer-events-none select-none text-amber-200/80 font-serif italic text-xs animate-float-gentle">
          <span className="text-[10px] opacity-70">z</span>
          <span className="text-xs opacity-90 -mt-1">z</span>
          <span className="text-sm opacity-100 -mt-1">Z</span>
        </div>
        <Image
          src="/teady-sleep1.webp"
          alt="Sleepy Teddy"
          width={150}
          height={150}
          className="w-full h-auto drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)] select-none"
        />
      </div>
      )}
    </section>
  );
}
