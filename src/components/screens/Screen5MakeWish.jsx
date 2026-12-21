"use client";

import { useState } from "react";
import Image from "next/image";
import { triggerHaptic } from "@/utils/haptics";
import { downloadWishCertificate } from "@/utils/finaleExports";

export default function Screen5MakeWish({
  recipientName = "You",
  wishMade,
  wishStars,
  studioConfig = {},
  onMakeWish,
  isExiting
}) {
  const showLantern = studioConfig.s5Lantern !== false;
  const showStars = studioConfig.s5Stars !== false;
  const [lanternText, setLanternText] = useState("");
  const [lastWishText, setLastWishText] = useState("");
  const [releasedLanterns, setReleasedLanterns] = useState([]);

  const handleReleaseLantern = () => {
    const clean = lanternText.trim() || "A year full of joy ✨";
    triggerHaptic([15, 25, 15]);
    setLastWishText(clean);
    setReleasedLanterns((prev) => [
      ...prev,
      { id: Date.now(), text: clean, left: `${22 + Math.random() * 56}%` }
    ]);
    setLanternText("");
  };

  return (
    <section className={`screen-section active visible ${isExiting ? "exiting" : ""} flex-col items-center justify-center w-full max-w-5xl mx-auto relative py-4`}>
      <div className="absolute inset-0 pointer-events-none overflow-visible z-30">
        {showStars && wishStars.map((star) => (
          <div
            key={star.id}
            className="absolute text-amber-400 text-xl pointer-events-none"
            style={{
              left: star.left,
              bottom: star.bottom,
              animation: `riseWishStar ${star.duration} ease-out ${star.delay} forwards`
            }}
          >
            ✦
          </div>
        ))}
        {releasedLanterns.map((lantern) => (
          <div
            key={lantern.id}
            className="absolute bottom-10 flex flex-col items-center pointer-events-none"
            style={{
              left: lantern.left,
              animation: "riseWishStar 3.2s ease-out forwards"
            }}
          >
            <div className="px-2.5 py-1 rounded-full bg-amber-100/95 border border-amber-300 text-[10px] font-semibold text-amber-900 shadow-md mb-1 whitespace-nowrap">
              {lantern.text}
            </div>
            <span className="text-3xl drop-shadow-[0_0_12px_rgba(251,191,36,0.9)]">🏮</span>
          </div>
        ))}
      </div>

      <div className="w-full grid grid-cols-1 md:grid-cols-2 items-center gap-8 md:gap-10 px-2 sm:px-6">
        {/* Left Column: Frosted Wish Card + Narrative + 3D Stitched Pill Button */}
        <div className="animate-slide5-left relative bg-white/90 border border-pink-200/80 rounded-[28px] p-7 sm:p-9 shadow-[0_16px_40px_-14px_rgba(229,107,129,0.18)] flex flex-col items-center md:items-start text-center md:text-left">
          <div className="absolute -top-4 -right-3 w-10 h-10 pointer-events-none rotate-12 animate-float-gentle">
            <Image src="/simple-ribbon1.webp" alt="Ribbon" width={40} height={40} className="w-full h-auto drop-shadow-sm select-none" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50 border border-pink-200/80 text-[11px] font-semibold text-[#e56b81] tracking-wide mb-3 shadow-2xs">
            <span>✨</span>
            <span>Make a birthday wish</span>
            <span>✨</span>
          </span>

          <h2 className="font-serif-display text-[36px] sm:text-[44px] md:text-[48px] leading-[1.08] font-semibold text-[#2d2226] mb-3 tracking-tight">
            {wishMade ? (
              <>Your wish is <span className="italic text-[#e56b81]">on its way ✨</span></>
            ) : (
              <>Close your eyes<span className="italic text-[#e56b81]">...</span></>
            )}
          </h2>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#6e565e] mb-4 max-w-[350px]">
            {wishMade
              ? "Somewhere up in the starry sky, a tiny star just smiled and said yes."
              : "Take a quiet breath, close your eyes, and make a sweet little wish for the year ahead."}
          </p>

          {/* Optional Wish Sky Lantern Input */}
          {showLantern && (
            <div className="flex items-center gap-1.5 w-full max-w-[340px] mb-5">
              <input
                type="text"
                value={lanternText}
                onChange={(e) => setLanternText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleReleaseLantern()}
                placeholder="Type a wish & release a lantern..."
                maxLength={42}
                className="flex-1 px-3.5 py-2 rounded-full bg-pink-50/70 border border-pink-200 text-xs text-[#38282e] placeholder:text-[#9c828a] focus:outline-none focus:border-[#e56b81]"
              />
              <button
                type="button"
                onClick={handleReleaseLantern}
                className="px-3.5 py-2 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-bold cursor-pointer transition-all shrink-0"
                title="Release a glowing wish lantern"
              >
                🏮 Send
              </button>
            </div>
          )}

          <button
            onClick={onMakeWish}
            className="btn-surprise-pill group cursor-pointer"
            title="Make a wish"
          >
            <div className="btn-surprise-stitch" />
            <div className="btn-surprise-orb relative z-10">
              <svg className="w-5 h-5 text-white drop-shadow-[0_1px_1px_rgba(150,20,50,0.25)]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </div>
            <span className="font-sans font-bold text-white text-base sm:text-lg tracking-wide drop-shadow-[0_1px_2px_rgba(160,30,65,0.35)] px-2 relative z-10">
              {wishMade ? "See our memories" : "I made my wish"}
            </span>
            <div className="relative flex items-center justify-center shrink-0 w-7 h-7 mr-1 z-10">
              <svg className="w-5 h-5 text-[#facc15] drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)] group-hover:rotate-12 transition-transform duration-300" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.3 14.7L1.5 12L9.3 9.3L12 1.5Z"/>
              </svg>
            </div>
          </button>

          {(wishMade || releasedLanterns.length > 0) && (
            <button
              type="button"
              onClick={() => downloadWishCertificate({ recipientName, wishText: lastWishText })}
              className="mt-3 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white border border-pink-200 text-[11px] font-bold text-[#e56b81] shadow-2xs cursor-pointer transition-all"
            >
              📜 Download Wish Certificate
            </button>
          )}
        </div>

        {/* Right Column: Lush Magical Wish Stage */}
        <div className="animate-slide5-right relative flex flex-col items-center justify-center pt-4">
          <div
            className="absolute inset-0 m-auto w-80 h-80 sm:w-96 sm:h-96 rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(254, 240, 138, 0.45) 0%, rgba(251, 207, 232, 0.28) 45%, rgba(251, 207, 232, 0) 72%)"
            }}
          />

          <span className="absolute top-2 left-6 text-amber-400 text-lg animate-twinkle pointer-events-none">✦</span>
          <span className="absolute top-6 right-8 text-pink-400 text-base animate-twinkle pointer-events-none" style={{ animationDelay: "0.8s" }}>✦</span>
          <div className="absolute top-0 left-1/3 bg-white/95 px-2.5 py-0.5 rounded-full border border-pink-200 shadow-xs text-[11px] font-serif-display italic text-[#e56b81] animate-float-gentle pointer-events-none z-30">
            wish... ✨
          </div>

          <div className="relative flex items-end justify-center gap-1 sm:gap-2 z-20">
            <div className="w-[168px] sm:w-[215px] animate-float-gentle relative z-20 -mr-4 sm:-mr-5">
              <Image
                src="/pray-teddy1.webp"
                alt="Teddy Making a Wish"
                width={240}
                height={280}
                className="w-full h-auto select-none"
                priority
              />
            </div>

            <div className="relative w-[172px] sm:w-[225px] z-10">
              <div
                className="absolute -top-8 left-1/2 -translate-x-1/2 w-44 h-44 rounded-full pointer-events-none"
                style={{
                  background: "radial-gradient(circle, rgba(253, 224, 71, 0.65) 0%, rgba(251, 191, 36, 0.25) 45%, rgba(251, 191, 36, 0) 70%)"
                }}
              />
              <Image
                src="/cake1.webp"
                alt="Birthday Cake with Lit Candles"
                width={240}
                height={280}
                className="w-full h-auto select-none relative z-10"
                priority
              />
            </div>
          </div>

          <div
            className="w-64 sm:w-80 h-6 -mt-3 rounded-full pointer-events-none z-0"
            style={{
              background: "radial-gradient(ellipse at center, rgba(190, 145, 165, 0.35) 0%, rgba(190, 145, 165, 0) 70%)"
            }}
          />
        </div>
      </div>
    </section>
  );
}
