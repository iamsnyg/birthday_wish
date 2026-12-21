"use client";

import { useState, useEffect, useRef } from "react";
import { CAKE_FLAVORS } from "@/constants/birthdayConfig";

export default function Screen4CakeCutting({
  cakeSliced,
  isKnifeCutting,
  allCandlesBlown,
  candlesBlown,
  knifeRevealed,
  sliceProgress,
  cakeFlavor = "strawberry",
  cakeTopperText = "",
  studioConfig = {},
  isExiting,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onBlowCandle,
  onBlowAllCandles,
  onCompleteSlice,
  onNext
}) {
  const showMicBlow = studioConfig.s4MicBlow !== false;
  const allowKnifeSlice = studioConfig.s4KnifeSlice !== false;
  const activeFlavor = CAKE_FLAVORS.find((f) => f.id === cakeFlavor) || CAKE_FLAVORS[0];
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState("");
  const micStreamRef = useRef(null);
  const micRafRef = useRef(null);
  const micCtxRef = useRef(null);
  const candlesBlownRef = useRef(candlesBlown);

  useEffect(() => {
    candlesBlownRef.current = candlesBlown;
  }, [candlesBlown]);

  const cleanupMicHardware = () => {
    if (micRafRef.current) cancelAnimationFrame(micRafRef.current);
    micRafRef.current = null;
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
  };

  const stopMic = () => {
    cleanupMicHardware();
    setMicActive(false);
  };

  useEffect(() => {
    if (allCandlesBlown) {
      cleanupMicHardware();
      queueMicrotask(() => setMicActive(false));
    }
    return () => cleanupMicHardware();
  }, [allCandlesBlown]);

  const handleToggleMic = async () => {
    if (micActive) {
      stopMic();
      return;
    }
    setMicError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMicError("Mic not supported");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      micCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);
      let blowHits = 0;
      let lastBlowTime = 0;

      const detectBlow = () => {
        if (!micStreamRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < 24; i++) sum += dataArray[i];
        const avg = sum / 24;

        const now = performance.now();
        if (avg > 45 && now - lastBlowTime > 380) {
          blowHits += 1;
          if (blowHits >= 4) {
            const nextIdx = candlesBlownRef.current.findIndex((b) => !b);
            if (nextIdx !== -1) {
              onBlowCandle(nextIdx);
              lastBlowTime = now;
              blowHits = 0;
            }
          }
        } else {
          blowHits = Math.max(0, blowHits - 0.4);
        }
        micRafRef.current = requestAnimationFrame(detectBlow);
      };
      micRafRef.current = requestAnimationFrame(detectBlow);
    } catch {
      setMicError("Mic permission denied");
      stopMic();
    }
  };

  return (
          <section className={`screen-section active visible ${isExiting ? "exiting" : ""} flex-col items-center text-center w-full max-w-lg mx-auto py-2`}>
            <p className="font-serif-display italic text-[#e56b81] text-lg sm:text-xl mb-0.5 tracking-wide">
              Cake celebration ✨
            </p>
            <h2 className="font-serif-display text-[30px] sm:text-[38px] leading-[1.12] font-bold text-[#38282e] mb-1.5">
              {cakeSliced
                ? "First slice served! 🍰"
                : isKnifeCutting
                ? "Slicing through all 3 tiers... 🔪✨"
                : !allCandlesBlown
                ? "Blow out the 3 candles! 🕯️"
                : "Slice the 3-tier cake! 🔪"}
            </h2>
            <p className="text-xs sm:text-sm text-[#7c676e] max-w-xs mb-3">
              {cakeSliced
                ? "A royal 3-tier slice for a sweet year ahead. Happy Birthday!"
                : isKnifeCutting
                ? "Cutting a delicious piece of 3-floor birthday cake..."
                : !allCandlesBlown
                ? "Tap each candle flame to blow it out before cutting."
                : "Tap the royal knife or cake to slice through all 3 tiers!"}
            </p>

            {/* Candle Blowout Status Pill & Mic Blow-Out Button */}
            {!cakeSliced && (
              <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                <div className="flex items-center gap-2 bg-white/90 px-4 py-1.5 rounded-full border border-pink-200/90 shadow-xs">
                  <span className="text-xs font-semibold text-[#5c454c]">Candles:</span>
                  {[0, 1, 2].map((idx) => (
                    <span
                      key={idx}
                      className={`w-3 h-3 rounded-full transition-all duration-300 ${
                        candlesBlown[idx] ? "bg-gray-300 scale-90" : "bg-amber-400 shadow-[0_0_8px_#f59e0b] animate-pulse"
                      }`}
                    />
                  ))}
                  <span className="text-[11px] font-bold text-[#e56b81] ml-1">
                    {candlesBlown.filter(Boolean).length}/3 blown
                  </span>
                </div>

                {!allCandlesBlown && showMicBlow && (
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border shadow-xs flex items-center gap-1.5 cursor-pointer transition-all ${
                      micActive
                        ? "bg-[#e56b81] text-white border-[#d9526b] animate-pulse"
                        : "bg-white/90 hover:bg-pink-50 text-[#d9526b] border-pink-200"
                    }`}
                    title="Blow into your microphone to blow out the candles!"
                  >
                    <span>🎤</span>
                    <span>{micActive ? "Blow into mic now!" : "Blow with Mic"}</span>
                  </button>
                )}
              </div>
            )}
            {micError && !allCandlesBlown && (
              <p className="text-[10px] text-rose-500 -mt-2 mb-2">{micError} — tap candles instead!</p>
            )}

            {/* 3-Tier (3-Floor) Cake Stage with Royal Knife */}
            <div
              onMouseDown={onPointerDown}
              onMouseMove={onPointerMove}
              onMouseUp={onPointerUp}
              onTouchStart={onPointerDown}
              onTouchMove={onPointerMove}
              onTouchEnd={onPointerUp}
              onClick={() => {
                if (allCandlesBlown && !cakeSliced && !isKnifeCutting) {
                  onCompleteSlice();
                }
              }}
              className={`relative w-[340px] h-[260px] sm:w-[480px] sm:h-[360px] flex items-center justify-center select-none mb-3 ${
                allCandlesBlown && !cakeSliced ? "touch-none cursor-pointer" : ""
              }`}
            >
              {cakeTopperText?.trim() && (
                <div className="absolute top-1 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 rounded-full bg-white/95 border border-amber-300/90 shadow-md text-[11px] sm:text-xs font-serif-display font-bold text-[#9a3412] whitespace-nowrap pointer-events-none">
                  ✨ {cakeTopperText.trim()} ✨
                </div>
              )}
              <svg
                className="w-full h-full overflow-visible select-none"
                style={{ filter: activeFlavor.filter !== "none" ? activeFlavor.filter : undefined }}
                viewBox="0 0 480 360"
                fill="none"
              >
                <defs>
                  {/* Stand Gradient */}
                  <linearGradient id="standGrad3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="50%" stopColor="#fdf7f9" />
                    <stop offset="100%" stopColor="#ebdbe2" />
                  </linearGradient>

                  {/* Tier 1 (Bottom Floor - Rose Velvet Berry) */}
                  <linearGradient id="tier1SideGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#fda4af" />
                    <stop offset="28%" stopColor="#fb7185" />
                    <stop offset="68%" stopColor="#f43f5e" />
                    <stop offset="100%" stopColor="#be123c" />
                  </linearGradient>
                  <linearGradient id="tier1TopGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fff1f2" />
                    <stop offset="55%" stopColor="#ffe4e6" />
                    <stop offset="100%" stopColor="#fecdd3" />
                  </linearGradient>

                  {/* Tier 2 (Middle Floor - Warm Vanilla Chantilly) */}
                  <linearGradient id="tier2SideGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#fffbeb" />
                    <stop offset="35%" stopColor="#fef3c7" />
                    <stop offset="70%" stopColor="#fde68a" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                  <linearGradient id="tier2TopGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="50%" stopColor="#fffbeb" />
                    <stop offset="100%" stopColor="#fef3c7" />
                  </linearGradient>

                  {/* Tier 3 (Top Floor - Pastel Strawberry Lavender) */}
                  <linearGradient id="tier3SideGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#f5d0fe" />
                    <stop offset="30%" stopColor="#e879f9" />
                    <stop offset="70%" stopColor="#d946ef" />
                    <stop offset="100%" stopColor="#a21caf" />
                  </linearGradient>
                  <linearGradient id="tier3TopGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#faf5ff" />
                    <stop offset="50%" stopColor="#f3e8ff" />
                    <stop offset="100%" stopColor="#e9d5ff" />
                  </linearGradient>

                  {/* 3-Tier Layered Sponge Core Fillings */}
                  <linearGradient id="spongeCoreGrad3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fff8ed" />
                    <stop offset="40%" stopColor="#fed7aa" />
                    <stop offset="100%" stopColor="#fdba74" />
                  </linearGradient>
                  <linearGradient id="creamFillGrad3" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ff4d6d" />
                    <stop offset="100%" stopColor="#c9184a" />
                  </linearGradient>

                  {/* Royal Luxury Knife Gradients */}
                  <linearGradient id="royalBladeMetal" x1="0" y1="0" x2="1" y2="0.6">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="22%" stopColor="#f1f5f9" />
                    <stop offset="50%" stopColor="#e2e8f0" />
                    <stop offset="80%" stopColor="#cbd5e1" />
                    <stop offset="100%" stopColor="#94a3b8" />
                  </linearGradient>
                  <linearGradient id="royalGoldGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="35%" stopColor="#f59e0b" />
                    <stop offset="75%" stopColor="#d97706" />
                    <stop offset="100%" stopColor="#78350f" />
                  </linearGradient>
                  <linearGradient id="royalPearlHandle" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="35%" stopColor="#fff0f5" />
                    <stop offset="70%" stopColor="#fce7f3" />
                    <stop offset="100%" stopColor="#f472b6" />
                  </linearGradient>

                  {/* Candle Flame Radiance */}
                  <radialGradient id="cake3FlameGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fde047" stopOpacity="0.88" />
                    <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="cake3FlameCore" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="#ea580c" />
                    <stop offset="30%" stopColor="#f59e0b" />
                    <stop offset="75%" stopColor="#fde047" />
                    <stop offset="100%" stopColor="#ffffff" />
                  </linearGradient>
                </defs>

                {/* Pedestal Shadow (cx=175) */}
                <ellipse cx="175" cy="336" rx="118" ry="12" fill="#b89aa8" opacity="0.32" />

                {/* Pedestal Base & Stem */}
                <ellipse cx="175" cy="328" rx="46" ry="7" fill="#dfd0d8" />
                <ellipse cx="175" cy="326" rx="40" ry="5.5" fill="#efe2e8" />
                <path d="M 163 282 H 187 L 192 328 H 158 Z" fill="url(#standGrad3)" />
                <line x1="175" y1="282" x2="175" y2="328" stroke="#ffffff" strokeWidth="2.2" opacity="0.8" />

                {/* Pedestal Main Stand Plate */}
                <ellipse cx="175" cy="282" rx="122" ry="18" fill="url(#standGrad3)" stroke="#dfd2da" strokeWidth="1.2" />
                <ellipse cx="175" cy="280" rx="114" ry="14" fill="#ffffff" opacity="0.82" />
                {/* Stand Scalloped Pearl Edge */}
                {[...Array(18)].map((_, i) => {
                  const angle = (i / 18) * Math.PI;
                  const px = 175 + Math.cos(angle) * 119;
                  const py = 282 + Math.sin(angle) * 16.5;
                  return <circle key={i} cx={px} cy={py} r="2" fill="#fbcfe8" />;
                })}

                {/* ======================================================== */}
                {/* 3-TIER REALISTIC BAKERY CAKE (Reacts with squish when cut)*/}
                {/* ======================================================== */}
                <g className={isKnifeCutting ? "cake-cutting-squish" : ""}>
                  {/* Cast Shadow on Stand under Floor 1 */}
                  <ellipse cx="175" cy="282" rx="98" ry="23" fill="#6b1d36" opacity="0.16" />

                  {/* ======================================================== */}
                  {/* FLOOR 1 (BOTTOM TIER): Rose Velvet Cream + Vanilla Drips */}
                  {/* ======================================================== */}
                  <g id="tier-floor-1">
                    {!(cakeSliced || (isKnifeCutting && sliceProgress >= 0.78)) ? (
                      <>
                        <path
                          d="M 80 234 A 95 22 0 0 0 270 234 V 280 A 95 22 0 0 1 80 280 Z"
                          fill="url(#tier1SideGrad)"
                        />
                        {/* Soft 3D Specular Highlight on left-front curve */}
                        <path
                          d="M 96 242 A 95 22 0 0 0 130 252 V 286 A 95 22 0 0 1 96 278 Z"
                          fill="#ffffff"
                          opacity="0.18"
                        />
                        {/* Piped Chantilly Cream Base Border (Puffy 3D Shells) */}
                        {[...Array(19)].map((_, i) => {
                          const angle = Math.PI - (i / 18) * Math.PI;
                          const px = 175 + Math.cos(angle) * 95;
                          const py = 280 + Math.sin(angle) * 22;
                          return (
                            <g key={i}>
                              <ellipse cx={px} cy={py + 0.8} rx="4.2" ry="3.2" fill="#f9d5e0" />
                              <ellipse cx={px} cy={py} rx="3.8" ry="2.8" fill="#ffffff" />
                              <circle cx={px - 0.8} cy={py - 0.8} r="1" fill="#ffffff" opacity="0.9" />
                            </g>
                          );
                        })}

                        {/* Top Frosting Ellipse */}
                        <ellipse cx="175" cy="234" rx="95" ry="22" fill="url(#tier1TopGrad)" stroke="#fecdd3" strokeWidth="0.9" />

                        {/* Glossy White Vanilla Cream Drips along Tier 1 Top Rim */}
                        <path
                          d="M 80 234
                             C 84 250, 92 250, 96 238
                             C 101 258, 111 260, 114 242
                             C 121 252, 129 250, 134 244
                             C 141 264, 151 264, 155 245
                             C 163 256, 173 255, 178 246
                             C 186 263, 196 263, 200 245
                             C 208 254, 217 254, 222 243
                             C 230 262, 240 260, 243 241
                             C 250 250, 258 249, 261 238
                             C 265 248, 269 246, 270 234
                             A 95 22 0 0 1 80 234 Z"
                          fill="#ffffff"
                          opacity="0.96"
                        />
                        {/* Gloss Highlights on Drips */}
                        <ellipse cx="107" cy="252" rx="1.4" ry="3" fill="#fff1f2" opacity="0.9" />
                        <ellipse cx="147" cy="256" rx="1.5" ry="3.4" fill="#fff1f2" opacity="0.9" />
                        <ellipse cx="192" cy="255" rx="1.5" ry="3.2" fill="#fff1f2" opacity="0.9" />
                        <ellipse cx="235" cy="253" rx="1.4" ry="3" fill="#fff1f2" opacity="0.9" />
                      </>
                    ) : (
                      <>
                        {/* TIER 1 WITH FRAMED 3D WEDGE CUTOUT REMOVED (68deg -> 20deg) */}
                        {/* Strictly increasing X: 80 -> 210.6 -> 222.0 -> 264.3 -> 270 */}
                        {/* Left Outer Side Wall (180deg -> 68deg) */}
                        <path
                          d="M 80 234 A 95 22 0 0 0 210.6 254.4 V 300.4 A 95 22 0 0 1 80 280 Z"
                          fill="url(#tier1SideGrad)"
                        />
                        {/* Soft 3D Specular Highlight on left-front curve */}
                        <path
                          d="M 96 242 A 95 22 0 0 0 130 252 V 286 A 95 22 0 0 1 96 278 Z"
                          fill="#ffffff"
                          opacity="0.18"
                        />

                        {/* Recessed 3D Inner Left Wall (210.6 -> 222.0, strictly INSIDE cutout!) */}
                        <polygon points="210.6,254.4 222,236 222,282 210.6,300.4" fill="#f6c48a" />
                        <line x1="210.6" y1="268.4" x2="222" y2="250" stroke="#fef3c7" strokeWidth="3.2" />
                        <line x1="210.6" y1="272.4" x2="222" y2="254" stroke="#be123c" strokeWidth="2.4" opacity="0.85" />
                        <line x1="210.6" y1="284.4" x2="222" y2="266" stroke="#fef3c7" strokeWidth="3.2" />
                        <line x1="210.6" y1="288.4" x2="222" y2="270" stroke="#be123c" strokeWidth="2.4" opacity="0.85" />

                        {/* Recessed 3D Inner Back Wall (222.0 -> 264.3, Warmly Lit Vanilla Sponge & Jam) */}
                        <polygon points="222,236 264.3,241.5 264.3,287.5 222,282" fill="url(#spongeCoreGrad3)" />
                        <line x1="222" y1="250" x2="264.3" y2="255.5" stroke="#ffffff" strokeWidth="3.2" />
                        <line x1="222" y1="254" x2="264.3" y2="259.5" stroke="url(#creamFillGrad3)" strokeWidth="2.4" />
                        <line x1="222" y1="266" x2="264.3" y2="271.5" stroke="#ffffff" strokeWidth="3.2" />
                        <line x1="222" y1="270" x2="264.3" y2="275.5" stroke="url(#creamFillGrad3)" strokeWidth="2.4" />
                        {/* Crisp Interior Corner Crease */}
                        <line x1="222" y1="236" x2="222" y2="282" stroke="#b45309" strokeWidth="1" opacity="0.35" />

                        {/* Right Outer Side Wall (20deg -> 0deg, keeps cake silhouette round!) */}
                        <path
                          d="M 264.3 241.5 A 95 22 0 0 0 270 234 V 280 A 95 22 0 0 1 264.3 287.5 Z"
                          fill="#be123c"
                        />

                        {/* Piped Chantilly Cream Base Border (Wraps both left & right of cutout) */}
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 16, 17, 18].map((i) => {
                          const angle = Math.PI - (i / 18) * Math.PI;
                          const px = 175 + Math.cos(angle) * 95;
                          const py = 280 + Math.sin(angle) * 22;
                          return (
                            <g key={i}>
                              <ellipse cx={px} cy={py + 0.8} rx="4.2" ry="3.2" fill="#f9d5e0" />
                              <ellipse cx={px} cy={py} rx="3.8" ry="2.8" fill="#ffffff" />
                            </g>
                          );
                        })}

                        {/* Notched Top Frosting (Wedge 68deg->20deg cleanly notched out!) */}
                        <path
                          d="M 264.3 241.5 A 95 22 0 1 0 210.6 254.4 L 222 236 Z"
                          fill="url(#tier1TopGrad)"
                          stroke="#fecdd3"
                          strokeWidth="0.9"
                        />

                        {/* Glossy White Vanilla Cream Drips (Stops cleanly at 68deg cut) */}
                        <path
                          d="M 80 234
                             C 84 250, 92 250, 96 238
                             C 101 258, 111 260, 114 242
                             C 121 252, 129 250, 134 244
                             C 141 264, 151 264, 155 245
                             C 163 256, 173 255, 178 246
                             C 186 263, 196 263, 200 245
                             C 204 252, 208 254, 210.6 254.4
                             A 95 22 0 0 1 80 234 Z"
                          fill="#ffffff"
                          opacity="0.96"
                        />
                      </>
                    )}

                    {/* Tier 2 Cast Shadow on top of Tier 1 */}
                    <ellipse cx="175" cy="233" rx="73" ry="18" fill="#881337" opacity="0.16" />
                  </g>

                  {/* ======================================================== */}
                  {/* FLOOR 2 (MIDDLE TIER): French Vanilla Chantilly + Cream  */}
                  {/* ======================================================== */}
                  <g id="tier-floor-2">
                    <path
                      d="M 105 188 A 70 17 0 0 0 245 188 V 232 A 70 17 0 0 1 105 232 Z"
                      fill="url(#tier2SideGrad)"
                    />
                    {/* Soft 3D Specular Highlight */}
                    <path
                      d="M 118 194 A 70 17 0 0 0 144 202 V 238 A 70 17 0 0 1 118 230 Z"
                      fill="#ffffff"
                      opacity="0.24"
                    />
                    {/* Piped Chantilly Cream Base Border */}
                    {[...Array(15)].map((_, i) => {
                      const angle = Math.PI - (i / 14) * Math.PI;
                      const px = 175 + Math.cos(angle) * 70;
                      const py = 232 + Math.sin(angle) * 17;
                      return (
                        <g key={i}>
                          <ellipse cx={px} cy={py + 0.6} rx="3.5" ry="2.6" fill="#fde68a" />
                          <ellipse cx={px} cy={py} rx="3.1" ry="2.3" fill="#ffffff" />
                        </g>
                      );
                    })}

                    <ellipse cx="175" cy="188" rx="70" ry="17" fill="url(#tier2TopGrad)" stroke="#fef08a" strokeWidth="0.9" />

                    {/* Strawberry Cream / Ganache Drips on Tier 2 */}
                    <path
                      d="M 105 188
                         C 109 202, 116 202, 119 192
                         C 125 210, 134 211, 137 195
                         C 144 205, 151 204, 155 196
                         C 162 213, 171 213, 175 197
                         C 182 206, 190 206, 194 196
                         C 201 212, 210 211, 213 195
                         C 220 203, 227 202, 231 192
                         C 236 201, 242 200, 245 188
                         A 70 17 0 0 1 105 188 Z"
                      fill="#fff5f7"
                      opacity="0.97"
                    />
                    {/* Soft Pink Berry Glaze Accent Drips */}
                    <path
                      d="M 129 194 C 130 207, 135 207, 136 195 Z M 166 197 C 167 210, 172 210, 173 197 Z M 205 195 C 206 208, 211 208, 212 195 Z"
                      fill="#fda4af"
                      opacity="0.7"
                    />

                    {/* Tier 3 Cast Shadow on top of Tier 2 */}
                    <ellipse cx="175" cy="187" rx="49" ry="13" fill="#b45309" opacity="0.16" />
                  </g>

                  {/* ======================================================== */}
                  {/* FLOOR 3 (TOP TIER): Lush Whipped Cream Crown & Berries   */}
                  {/* ======================================================== */}
                  <g id="tier-floor-3">
                    <path
                      d="M 129 144 A 46 12 0 0 0 221 144 V 184 A 46 12 0 0 1 129 184 Z"
                      fill="url(#tier3SideGrad)"
                    />
                    {/* Soft 3D Specular Highlight */}
                    <path
                      d="M 138 148 A 46 12 0 0 0 156 154 V 188 A 46 12 0 0 1 138 182 Z"
                      fill="#ffffff"
                      opacity="0.2"
                    />

                    {/* Piped Cream Pearls around Tier 3 Base */}
                    {[...Array(11)].map((_, i) => {
                      const angle = Math.PI - (i / 10) * Math.PI;
                      const px = 175 + Math.cos(angle) * 46;
                      const py = 184 + Math.sin(angle) * 12;
                      return (
                        <g key={i}>
                          <ellipse cx={px} cy={py + 0.5} rx="2.8" ry="2.1" fill="#f3e8ff" />
                          <ellipse cx={px} cy={py} rx="2.5" ry="1.8" fill="#ffffff" />
                        </g>
                      );
                    })}

                    {/* Thick Fluffy Whipped Cream Cloud Covering the Top! */}
                    <ellipse cx="175" cy="144" rx="47" ry="12.5" fill="#fff1f5" stroke="#fbcfe8" strokeWidth="0.9" />
                    {/* Rich Flowing White Whipped Cream Drips on Tier 3 */}
                    <path
                      d="M 129 144
                         C 132 157, 138 157, 141 148
                         C 146 164, 154 165, 157 151
                         C 163 159, 169 158, 173 152
                         C 178 166, 186 166, 189 151
                         C 195 159, 202 158, 206 149
                         C 210 160, 217 159, 221 144
                         A 46 12 0 0 1 129 144 Z"
                      fill="#ffffff"
                      opacity="0.98"
                    />
                    {/* Fluffy Central Whipped Cream Mound on Top */}
                    <ellipse cx="175" cy="141" rx="39" ry="10.5" fill="#ffffff" />
                    <ellipse cx="175" cy="139" rx="31" ry="8" fill="#fffafc" stroke="#fce7f3" strokeWidth="0.6" />

                    {/* Sculpted 3D Whipped Cream Rosettes & Fresh Strawberries on Top Crown */}
                    {[
                      { x: 136, y: 143, berry: true },
                      { x: 152, y: 150, berry: false },
                      { x: 175, y: 153, berry: true },
                      { x: 198, y: 150, berry: false },
                      { x: 214, y: 143, berry: true },
                      { x: 202, y: 135, berry: false },
                      { x: 175, y: 132, berry: false },
                      { x: 148, y: 135, berry: false },
                    ].map((pt, i) => (
                      <g key={i}>
                        {/* 3D Cream Swirl Shadow & Puffy Peak */}
                        <ellipse cx={pt.x} cy={pt.y + 1} rx="6.2" ry="4.2" fill="#fce7f3" />
                        <ellipse cx={pt.x} cy={pt.y} rx="5.6" ry="3.8" fill="#ffffff" />
                        <path
                          d={`M ${pt.x - 3.5} ${pt.y} Q ${pt.x} ${pt.y - 5.5} ${pt.x + 3.5} ${pt.y}`}
                          fill="#ffffff"
                          stroke="#fbcfe8"
                          strokeWidth="0.4"
                        />
                        <circle cx={pt.x - 1} cy={pt.y - 2} r="1.1" fill="#ffffff" />
                        {pt.berry && (
                          <g>
                            {/* Plump Glossy Strawberry */}
                            <path
                              d={`M ${pt.x} ${pt.y - 8} C ${pt.x + 4.5} ${pt.y - 4}, ${pt.x + 3.5} ${pt.y + 0.5}, ${pt.x} ${pt.y + 1.5} C ${pt.x - 3.5} ${pt.y + 0.5}, ${pt.x - 4.5} ${pt.y - 4}, ${pt.x} ${pt.y - 8} Z`}
                              fill="#e11d48"
                            />
                            {/* White Gloss Shine */}
                            <ellipse cx={pt.x - 1.3} cy={pt.y - 4} rx="0.8" ry="1.6" fill="#ffffff" opacity="0.7" />
                            {/* Tiny Seeds */}
                            <circle cx={pt.x + 1} cy={pt.y - 3} r="0.4" fill="#fef08a" />
                            <circle cx={pt.x - 0.5} cy={pt.y - 1.2} r="0.4" fill="#fef08a" />
                            {/* Green Leaves */}
                            <path d={`M ${pt.x} ${pt.y - 8.5} L ${pt.x - 2.5} ${pt.y - 6.5} L ${pt.x + 2.5} ${pt.y - 6.5} Z`} fill="#16a34a" />
                          </g>
                        )}
                      </g>
                    ))}
                  </g>

                  {/* ======================================================== */}
                  {/* 3 CANDLES ON TOP OF CREAM CROWN (LEFT, CENTER, RIGHT)    */}
                  {/* ======================================================== */}
                  <g id="tier3-candles">
                    {/* CANDLE 0: Left Candle (Pastel Pink) */}
                    <g
                      className={!candlesBlown[0] ? "cursor-pointer" : ""}
                      onClick={(e) => {
                        if (!candlesBlown[0]) {
                          e.stopPropagation();
                          onBlowCandle(0);
                        }
                      }}
                    >
                      <rect x="142" y="65" width="24" height="75" fill="transparent" />
                      <rect x="152" y="103" width="5.5" height="35" rx="2.2" fill="#f472b6" />
                      <line x1="152" y1="111" x2="157.5" y2="114" stroke="#ffffff" strokeWidth="1.8" opacity="0.85" />
                      <line x1="152" y1="121" x2="157.5" y2="124" stroke="#ffffff" strokeWidth="1.8" opacity="0.85" />
                      <line x1="155" y1="103" x2="155" y2="97" stroke="#374151" strokeWidth="1.4" strokeLinecap="round" />
                      {!candlesBlown[0] ? (
                        <g className="animate-flame">
                          <circle cx="155" cy="85" r="14" fill="url(#cake3FlameGlow)" />
                          <path d="M 155 73 C 160.5 82, 161.5 91, 155 97 C 149 91, 150 82, 155 73 Z" fill="url(#cake3FlameCore)" />
                          <ellipse cx="155" cy="88" rx="2" ry="4.8" fill="#ffffff" opacity="0.95" />
                          <ellipse cx="155" cy="95" rx="1.5" ry="1.1" fill="#38bdf8" opacity="0.85" />
                        </g>
                      ) : (
                        <g className="animate-smoke-wisp pointer-events-none">
                          <path d="M155 97 Q150 89 157 83 Q159 76 153 69" fill="none" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
                        </g>
                      )}
                    </g>

                    {/* CANDLE 1: Center Candle (Warm Golden) */}
                    <g
                      className={!candlesBlown[1] ? "cursor-pointer" : ""}
                      onClick={(e) => {
                        if (!candlesBlown[1]) {
                          e.stopPropagation();
                          onBlowCandle(1);
                        }
                      }}
                    >
                      <rect x="163" y="55" width="24" height="85" fill="transparent" />
                      <rect x="172" y="93" width="6.5" height="44" rx="2.2" fill="#fbbf24" />
                      <line x1="172" y1="103" x2="178.5" y2="106" stroke="#ffffff" strokeWidth="2" opacity="0.88" />
                      <line x1="172" y1="115" x2="178.5" y2="118" stroke="#ffffff" strokeWidth="2" opacity="0.88" />
                      <line x1="175" y1="93" x2="175" y2="86" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" />
                      {!candlesBlown[1] ? (
                        <g className="animate-flame" style={{ animationDelay: "0.25s" }}>
                          <circle cx="175" cy="74" r="16" fill="url(#cake3FlameGlow)" />
                          <path d="M 175 61 C 181.5 71, 182.5 81, 175 86 C 167.5 81, 168.5 71, 175 61 Z" fill="url(#cake3FlameCore)" />
                          <ellipse cx="175" cy="77" rx="2.4" ry="5.2" fill="#ffffff" opacity="0.95" />
                          <ellipse cx="175" cy="84" rx="1.7" ry="1.2" fill="#38bdf8" opacity="0.85" />
                        </g>
                      ) : (
                        <g className="animate-smoke-wisp pointer-events-none">
                          <path d="M175 86 Q181 78 174 71 Q171 63 178 55" fill="none" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
                        </g>
                      )}
                    </g>

                    {/* CANDLE 2: Right Candle (Pastel Lavender) */}
                    <g
                      className={!candlesBlown[2] ? "cursor-pointer" : ""}
                      onClick={(e) => {
                        if (!candlesBlown[2]) {
                          e.stopPropagation();
                          onBlowCandle(2);
                        }
                      }}
                    >
                      <rect x="184" y="65" width="24" height="75" fill="transparent" />
                      <rect x="193" y="103" width="5.5" height="35" rx="2.2" fill="#c084fc" />
                      <line x1="193" y1="111" x2="198.5" y2="114" stroke="#ffffff" strokeWidth="1.8" opacity="0.85" />
                      <line x1="193" y1="121" x2="198.5" y2="124" stroke="#ffffff" strokeWidth="1.8" opacity="0.85" />
                      <line x1="196" y1="103" x2="196" y2="97" stroke="#374151" strokeWidth="1.4" strokeLinecap="round" />
                      {!candlesBlown[2] ? (
                        <g className="animate-flame" style={{ animationDelay: "0.5s" }}>
                          <circle cx="196" cy="85" r="14" fill="url(#cake3FlameGlow)" />
                          <path d="M 196 73 C 201.5 82, 202.5 91, 196 97 C 190 91, 191 82, 196 73 Z" fill="url(#cake3FlameCore)" />
                          <ellipse cx="196" cy="88" rx="2" ry="4.8" fill="#ffffff" opacity="0.95" />
                          <ellipse cx="196" cy="95" rx="1.5" ry="1.1" fill="#38bdf8" opacity="0.85" />
                        </g>
                      ) : (
                        <g className="animate-smoke-wisp pointer-events-none">
                          <path d="M196 97 Q201 89 194 83 Q191 75 198 68" fill="none" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
                        </g>
                      )}
                    </g>
                  </g>
                </g>

                {/* TIER 1 WEDGE CUT GUIDE (Lights up when all candles blown) */}
                {allCandlesBlown && !cakeSliced && !isKnifeCutting && (
                  <g className="pointer-events-none">
                    <path
                      d="M 222 236 L 210.6 254.4 L 210.6 300"
                      fill="none"
                      stroke="#e11d48"
                      strokeWidth="2.2"
                      strokeDasharray="4 3"
                      className="animate-cut-line"
                    />
                    <path
                      d="M 222 236 L 264.3 241.5"
                      fill="none"
                      stroke="#e11d48"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      className="animate-cut-line"
                    />
                    <circle cx="210.6" cy="254.4" r="4" fill="#e11d48" className="animate-ping" />
                  </g>
                )}

                {/* Cream Droplets, Sponge Crumbs & Sparkles Popping During Tier 1 Wedge Cut */}
                {isKnifeCutting && (
                  <g className="pointer-events-none">
                    <circle cx="248" cy="245" r="3.5" fill="#ffffff" className="animate-crumb-pop" style={{ "--tx": "16px", "--ty": "-16px" }} />
                    <circle cx="252" cy="256" r="2.8" fill="#fef08a" className="animate-crumb-pop" style={{ "--tx": "-12px", "--ty": "-12px", animationDelay: "0.18s" }} />
                    <circle cx="246" cy="268" r="3.2" fill="#ffffff" className="animate-crumb-pop" style={{ "--tx": "18px", "--ty": "-10px", animationDelay: "0.35s" }} />
                    <circle cx="258" cy="252" r="3" fill="#fda4af" className="animate-crumb-pop" style={{ "--tx": "18px", "--ty": "-14px", animationDelay: "0.55s" }} />
                    <circle cx="260" cy="268" r="3.2" fill="#fde047" className="animate-crumb-pop" style={{ "--tx": "14px", "--ty": "-16px", animationDelay: "0.75s" }} />
                    <circle cx="249" cy="250" r="4" fill="#fde047" className="animate-cut-sparkle" style={{ animationDelay: "0.25s" }} />
                    <circle cx="262" cy="264" r="4" fill="#f59e0b" className="animate-cut-sparkle" style={{ animationDelay: "0.65s" }} />
                  </g>
                )}

                {/* ======================================================== */}
                {/* DESSERT PLATE & GOURMET SLICE (Slides out from cake)     */}
                {/* ======================================================== */}
                {(cakeSliced || (isKnifeCutting && sliceProgress >= 0.78)) && (
                  <g id="served-dessert-group" className="slice-plate-reveal">
                    {/* Porcelain Plate Shadow */}
                    <ellipse cx="370" cy="292" rx="66" ry="18" fill="#c9b0ba" opacity="0.32" />
                    {/* Porcelain Plate with delicate pink & gold rim */}
                    <ellipse cx="370" cy="286" rx="64" ry="16" fill="#ffffff" stroke="#fbcfe8" strokeWidth="1.5" />
                    <ellipse cx="370" cy="285" rx="52" ry="12" fill="#fff5f7" />
                    <ellipse cx="370" cy="285" rx="49" ry="11" fill="none" stroke="#fde047" strokeWidth="0.8" strokeDasharray="3 2" />

                    {/* Mouth-Watering 3D Triangular Pastry Slice */}
                    <g id="gourmet-slice" transform="translate(335, 224)">
                      {/* Back/Right Curved Pink Frosting Crust (Rendered BEHIND sponge face!) */}
                      <path
                        d="M 40 8 Q 54 14 58 24 V 60 Q 52 50 40 44 Z"
                        fill="url(#tier1SideGrad)"
                      />
                      {/* White Cream Drip on Back Frosting Crust */}
                      <path
                        d="M 40 8 Q 54 14 58 24 C 55 32, 51 31, 49 22 C 47 29, 43 27, 40 16 Z"
                        fill="#ffffff"
                        opacity="0.95"
                      />

                      {/* Front Visible Cut Face (Golden Vanilla Sponge + Cream + Jam) */}
                      <polygon points="0,28 58,24 58,60 0,64" fill="url(#spongeCoreGrad3)" />
                      {/* Moist Chantilly Cream & Ruby Strawberry Jam Layers */}
                      <line x1="0" y1="39" x2="58" y2="35" stroke="#ffffff" strokeWidth="3.6" />
                      <line x1="0" y1="43.5" x2="58" y2="39.5" stroke="url(#creamFillGrad3)" strokeWidth="2.8" />
                      <line x1="0" y1="52" x2="58" y2="48" stroke="#ffffff" strokeWidth="3.6" />
                      <line x1="0" y1="56.5" x2="58" y2="52.5" stroke="url(#creamFillGrad3)" strokeWidth="2.8" />
                      {/* Subtle Sponge Texture Crumbs */}
                      <circle cx="16" cy="34" r="0.8" fill="#d97706" opacity="0.4" />
                      <circle cx="34" cy="31" r="0.9" fill="#d97706" opacity="0.35" />
                      <circle cx="46" cy="44" r="0.8" fill="#d97706" opacity="0.4" />

                      {/* Top Fluffy Whipped Cream Triangle */}
                      <polygon points="0,28 40,8 58,24" fill="#ffffff" stroke="#fbcfe8" strokeWidth="0.9" />
                      {/* Piped Cream Border along Back Edge */}
                      <ellipse cx="42" cy="12" rx="4.2" ry="2.8" fill="#ffffff" stroke="#fce7f3" strokeWidth="0.5" />
                      <ellipse cx="49" cy="17" rx="4.2" ry="2.8" fill="#ffffff" stroke="#fce7f3" strokeWidth="0.5" />
                      <ellipse cx="55" cy="22" rx="3.8" ry="2.6" fill="#ffffff" stroke="#fce7f3" strokeWidth="0.5" />

                      {/* Whipped Chantilly Rosette & Plump Strawberry on Top */}
                      <ellipse cx="36" cy="19" rx="6.5" ry="4" fill="#fce7f3" />
                      <ellipse cx="36" cy="18" rx="6" ry="3.5" fill="#ffffff" />
                      <path d="M 36 8 C 40.5 12, 40 17, 36 18.5 C 32 17, 31.5 12, 36 8 Z" fill="#e11d48" />
                      <ellipse cx="34.8" cy="12.5" rx="0.8" ry="1.5" fill="#ffffff" opacity="0.7" />
                      <path d="M 36 7.5 L 33.5 5.5 L 38.5 5.5 Z" fill="#16a34a" />
                      <circle cx="35.2" cy="14" r="0.5" fill="#fef08a" />
                      <circle cx="37.2" cy="15" r="0.5" fill="#fef08a" />
                    </g>

                    {/* Elegant Golden Dessert Fork beside slice */}
                    <g id="dessert-fork" transform="translate(412, 276) rotate(24)">
                      <path d="M 0 0 L 1.8 28 L -1.8 28 Z" fill="url(#royalGoldGrad)" stroke="#78350f" strokeWidth="0.4" />
                      <path d="M -3.5 0 L -3.5 -12 M 0 0 L 0 -13 M 3.5 0 L 3.5 -12" stroke="url(#royalGoldGrad)" strokeWidth="1.3" strokeLinecap="round" />
                      <path d="M -4 0 Q 0 3 4 0" fill="url(#royalGoldGrad)" />
                    </g>
                  </g>
                )}

                {/* ======================================================== */}
                {/* SCULPTED PATISSERIE CAKE KNIFE (Sleek, Tapered & Cute)   */}
                {/* ======================================================== */}
                {knifeRevealed && allowKnifeSlice && (
                  <g
                    id="royal-knife-tool"
                    className={`${
                      isKnifeCutting
                        ? "knife-slice-3tier-active"
                        : cakeSliced
                        ? "knife-parked-3tier"
                        : sliceProgress > 0
                        ? "cursor-grabbing"
                        : "animate-luxury-knife-hover cursor-pointer knife-appear-reveal"
                    }`}
                    style={
                      !isKnifeCutting && !cakeSliced && sliceProgress > 0
                        ? {
                            transform: `translate(${250 - sliceProgress * 18}px, ${148 + sliceProgress * 102}px) rotate(${-18 + sliceProgress * 22}deg)`,
                            transition: "none"
                          }
                        : undefined
                    }
                    onClick={(e) => {
                      if (allCandlesBlown && !cakeSliced && !isKnifeCutting) {
                        e.stopPropagation();
                        onCompleteSlice();
                      }
                    }}
                  >
                    {/* Ergonomic Curved Rose-Pearl Handle */}
                    <path
                      d="M -2.5 -3 C -3.8 -12, -3.6 -22, -2.2 -29 C -1.5 -32, 2.2 -32, 2.6 -29 C 3.6 -22, 3.5 -12, 2.5 -3 Z"
                      fill="url(#royalPearlHandle)"
                      stroke="#d89fb8"
                      strokeWidth="0.6"
                    />
                    {/* Subtle Highlight Along Handle Spine */}
                    <path d="M -1.2 -5 C -2 -14, -1.8 -22, -1 -28" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.8" strokeLinecap="round" />
                    {/* Tiny Rose-Gold Pommel Accent */}
                    <circle cx="0.2" cy="-30" r="1.4" fill="url(#royalGoldGrad)" />

                    {/* Sculpted Rose-Gold Bolster Collar */}
                    <rect x="-3.8" y="-3.5" width="7.6" height="3.5" rx="1.2" fill="url(#royalGoldGrad)" stroke="#78350f" strokeWidth="0.45" />

                    {/* Tapered Pointed Patisserie Blade (Sleek Triangular Profile) */}
                    <path
                      d="M -2.2 0
                         L -2.6 32
                         Q -2.2 42 0.8 47
                         L 5.2 35
                         L 4.2 0 Z"
                      fill="url(#royalBladeMetal)"
                      stroke="#94a3b8"
                      strokeWidth="0.5"
                    />
                    {/* Crisp Mirror Bevel Edge */}
                    <path d="M 4.2 0 L 5.2 35 L 0.8 47 L 2.8 34 L 2.6 0 Z" fill="#ffffff" opacity="0.92" />
                    {/* Delicate Serrated Edge Detail */}
                    <path d="M 4.5 8 L 5.2 10 L 4.6 12 L 5.3 14 L 4.7 16 L 5.4 18 L 4.8 20 L 5.4 22 L 4.8 24 L 5.3 26" fill="none" stroke="#cbd5e1" strokeWidth="0.6" />

                    {/* Shimmer Gleam moving down blade */}
                    {!cakeSliced && (
                      <line
                        x1="-1.5"
                        y1="10"
                        x2="3.8"
                        y2="20"
                        stroke="#ffffff"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        className="animate-blade-gleam"
                        opacity="0.9"
                      />
                    )}
                  </g>
                )}
              </svg>
            </div>

            {/* Upgraded Cohesive Slide 4 Action Buttons */}
            {!allCandlesBlown ? (
              <button
                onClick={onBlowAllCandles}
                className="btn-surprise-pill group cursor-pointer mt-1"
                title="Blow out all 3 candles"
              >
                <div className="btn-surprise-stitch" />
                <div className="btn-surprise-orb relative z-10">
                  <span className="text-base select-none">🕯️</span>
                </div>
                <span className="font-sans font-bold text-white text-base sm:text-lg tracking-wide drop-shadow-[0_1px_2px_rgba(160,30,65,0.35)] px-2 relative z-10">
                  Blow out all candles
                </span>
                <div className="relative flex items-center justify-center shrink-0 w-7 h-7 mr-1 z-10">
                  <span className="text-lg group-hover:scale-110 transition-transform">💨</span>
                </div>
              </button>
            ) : !cakeSliced ? (
              <button
                onClick={onCompleteSlice}
                disabled={isKnifeCutting}
                className="btn-surprise-pill group cursor-pointer mt-1 disabled:opacity-90"
                title="Cut the birthday cake"
              >
                <div className="btn-surprise-stitch" />
                <div className="btn-surprise-orb relative z-10">
                  <span className="text-base select-none">🔪</span>
                </div>
                <span className="font-sans font-bold text-white text-base sm:text-lg tracking-wide drop-shadow-[0_1px_2px_rgba(160,30,65,0.35)] px-2 relative z-10">
                  {isKnifeCutting ? "Slicing with love..." : "Cut the birthday cake"}
                </span>
                <div className="relative flex items-center justify-center shrink-0 w-7 h-7 mr-1 z-10">
                  <svg className="w-5 h-5 text-[#facc15] drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)] group-hover:rotate-12 transition-transform duration-300" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.3 14.7L1.5 12L9.3 9.3L12 1.5Z"/>
                  </svg>
                </div>
              </button>
            ) : (
              <button
                onClick={() => onNext()}
                className="btn-surprise-pill group cursor-pointer mt-1"
                title="Make a wish"
              >
                <div className="btn-surprise-stitch" />
                <div className="btn-surprise-orb relative z-10">
                  <svg className="w-5 h-5 text-white drop-shadow-[0_1px_1px_rgba(150,20,50,0.25)]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                </div>
                <span className="font-sans font-bold text-white text-base sm:text-lg tracking-wide drop-shadow-[0_1px_2px_rgba(160,30,65,0.35)] px-2 relative z-10">
                  Make a wish now ✨
                </span>
                <div className="relative flex items-center justify-center shrink-0 w-8 h-8 mr-1 z-10">
                  <svg className="w-6 h-6 text-[#facc15] drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)] group-hover:rotate-12 transition-transform duration-300" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.3 14.7L1.5 12L9.3 9.3L12 1.5Z"/>
                  </svg>
                </div>
              </button>
            )}
          </section>
  );
}
