"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { triggerHaptic } from "@/utils/haptics";

const POP_BALLOONS = [
  { id: "b1", color: "#fb7185", highlight: "#fda4af", label: "Main Character ✨", pos: "top-16 left-3 sm:left-8" },
  { id: "b2", color: "#c084fc", highlight: "#e9d5ff", label: "Pure Sunshine ☀️", pos: "top-24 right-4 sm:right-10" },
  { id: "b3", color: "#38bdf8", highlight: "#bae6fd", label: "100% Legend 🏆", pos: "top-12 right-1/4 hidden sm:flex" }
];

const FAIRY_BULBS = [
  { cx: 124.4, cy: 54.2, color: "#fca1b3", delay: "0.0s" },
  { cx: 171.4, cy: 62.1, color: "#38bdf8", delay: "0.3s" },
  { cx: 218.3, cy: 69.4, color: "#fdd95f", delay: "0.6s" },
  { cx: 265.2, cy: 75.9, color: "#a8d9c3", delay: "0.8s" },
  { cx: 312.2, cy: 81.8, color: "#cbb8e5", delay: "1.1s" },
  { cx: 359.1, cy: 86.9, color: "#fc9d7d", delay: "1.4s" },
  { cx: 406.1, cy: 91.4, color: "#fb7185", delay: "1.7s" },
  { cx: 453.1, cy: 95.3, color: "#fdd679", delay: "2.0s" },
  { cx: 500.0, cy: 98.4, color: "#48cae4", delay: "2.2s" },
  { cx: 547.0, cy: 100.8, color: "#f472b6", delay: "2.5s" },
  { cx: 594.0, cy: 102.6, color: "#ffd166", delay: "0.0s" },
  { cx: 641.0, cy: 103.7, color: "#80ded9", delay: "0.3s" },
  { cx: 688.0, cy: 104.1, color: "#fca1b3", delay: "0.6s" },
  { cx: 735.0, cy: 103.8, color: "#38bdf8", delay: "0.8s" },
  { cx: 782.0, cy: 102.9, color: "#fdd95f", delay: "1.1s" },
  { cx: 829.0, cy: 101.3, color: "#a8d9c3", delay: "1.4s" },
  { cx: 876.1, cy: 98.9, color: "#cbb8e5", delay: "1.7s" },
  { cx: 923.1, cy: 95.9, color: "#fc9d7d", delay: "2.0s" },
  { cx: 970.1, cy: 92.3, color: "#fb7185", delay: "2.2s" },
  { cx: 1017.2, cy: 87.9, color: "#fdd679", delay: "2.5s" },
  { cx: 1064.2, cy: 82.9, color: "#48cae4", delay: "0.0s" },
  { cx: 1111.3, cy: 77.1, color: "#f472b6", delay: "0.3s" },
  { cx: 1158.4, cy: 70.7, color: "#ffd166", delay: "0.6s" },
  { cx: 1205.4, cy: 63.6, color: "#80ded9", delay: "0.8s" }
];

export default function Screen3PartyRoom({
  recipientName,
  birthdayDate,
  selectedTeddyImg,
  beatTick,
  studioConfig = {},
  onGiftPop,
  onBalloonPop,
  onSaveSelfieToPolaroid,
  onNext,
  isExiting
}) {
  const showBalloons = studioConfig.s3Balloons !== false;
  const showSelfieBooth = studioConfig.s3SelfieBooth !== false;
  const showGiftBox = studioConfig.s3GiftBox !== false;
  const showFairyLights = studioConfig.s3FairyLights !== false;
  const showBunny = studioConfig.s3Bunny !== false;
  const customCompliments = studioConfig.balloonCompliments;
  const [giftTappedCount, setGiftTappedCount] = useState(0);
  const [teddyTapCount, setTeddyTapCount] = useState(0);
  const [poppedBalloons, setPoppedBalloons] = useState([]);
  const [activeCompliment, setActiveCompliment] = useState(null);
  const [isBoothOpen, setIsBoothOpen] = useState(false);
  const [capturedSelfie, setCapturedSelfie] = useState(null);
  const [boothError, setBoothError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const openPhotoBooth = async () => {
    setIsBoothOpen(true);
    setCapturedSelfie(null);
    setBoothError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      streamRef.current = stream;
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch {
      setBoothError("Camera permission denied or unavailable.");
    }
  };

  const closePhotoBooth = () => {
    stopCamera();
    setIsBoothOpen(false);
  };

  const handleCaptureSelfie = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");

    // Draw mirrored webcam frame
    ctx.save();
    ctx.translate(480, 0);
    ctx.scale(-1, 1);
    const vw = video.videoWidth || 480;
    const vh = video.videoHeight || 480;
    const minDim = Math.min(vw, vh);
    const sx = (vw - minDim) / 2;
    const sy = (vh - minDim) / 2;
    ctx.drawImage(video, sx, sy, minDim, minDim, 0, 0, 480, 480);
    ctx.restore();

    // Cute Party Hat & Banner Overlay
    ctx.strokeStyle = "#fbcfe8";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 466, 466);

    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.beginPath();
    ctx.roundRect(60, 405, 360, 48, 24);
    ctx.fill();

    ctx.fillStyle = "#e56b81";
    ctx.font = "bold 20px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(`Happy Birthday, ${recipientName}! 🎂`, 240, 436);

    const dataUrl = canvas.toDataURL("image/png");
    setCapturedSelfie(dataUrl);
    stopCamera();
  };

  const handleGiftTap = () => {
    if (giftTappedCount >= 2) return;
    const next = giftTappedCount + 1;
    setGiftTappedCount(next);
    triggerHaptic(next === 2 ? [20, 30, 20] : 15);
    if (next === 2) {
      onGiftPop?.();
    }
  };

  const handlePopBalloon = (balloon) => {
    if (poppedBalloons.includes(balloon.id)) return;
    setPoppedBalloons((prev) => [...prev, balloon.id]);
    setActiveCompliment(balloon.label);
    triggerHaptic(18);
    onBalloonPop?.();
  };

  return (
    <section className={`screen-section active visible ${isExiting ? "exiting" : ""} flex-col items-center w-full relative pt-1 sm:pt-2 pb-0 z-10`}>
      {/* Interactive Tappable Pop Balloons */}
      {showBalloons && POP_BALLOONS.map((b, idx) => {
        const isPopped = poppedBalloons.includes(b.id);
        const label = customCompliments?.[idx] || b.label;
        return !isPopped ? (
          <button
            key={b.id}
            type="button"
            onClick={() => handlePopBalloon({ ...b, label })}
            title="Tap to pop!"
            aria-label={`Pop balloon for ${label}`}
            className={`absolute ${b.pos} z-30 flex flex-col items-center cursor-pointer animate-balloon-drift hover:scale-110 active:scale-90 transition-transform group`}
          >
            <span
              className="w-8 h-10 sm:w-9 sm:h-11 rounded-full shadow-md relative flex items-start justify-start p-1.5 border border-white/50"
              style={{ background: `radial-gradient(circle at 30% 30%, ${b.highlight}, ${b.color})` }}
            >
              <span className="w-2 h-3 rounded-full bg-white/60 rotate-12" />
            </span>
            <span className="w-px h-5 bg-[#8c7279]/50" />
          </button>
        ) : null;
      })}

      {activeCompliment && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full bg-white/95 border border-pink-200 shadow-lg text-xs font-bold text-[#e56b81] animate-bounce pointer-events-none">
          🎈 {activeCompliment}
        </div>
      )}
      {/* Hanging Birthday Bunting Garland Across Top with Ribbon Bows & Fairy Lights */}
      <div className="w-full -mt-6 sm:-mt-8 mb-1 overflow-visible relative flex justify-center">
        <div className="w-full max-w-6xl 2xl:max-w-7xl relative">
          <Image
            src="/decorate-wall1.webp"
            alt="Party Garland"
            width={1328}
            height={359}
            className="w-full h-auto drop-shadow-xs select-none relative z-10"
            priority
          />

          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
            viewBox="0 0 1328 359"
          >
            <path
              d="M 90 48 Q 664 155 1240 58"
              fill="none"
              stroke="#5e505a"
              strokeWidth="1.6"
              opacity="0.65"
            />

            {showFairyLights && FAIRY_BULBS.map((bulb, idx) => {
              const isBeatLit = beatTick > 0 && idx % 2 === beatTick % 2;
              return (
                <g key={idx} className="animate-fairy-glow" style={{ animationDelay: bulb.delay }}>
                  <rect x={bulb.cx - 1.2} y={bulb.cy - 3} width="2.4" height="3" rx="0.5" fill="#4d3f47" />
                  <circle
                    cx={bulb.cx}
                    cy={bulb.cy + 3}
                    r={isBeatLit ? 12 : 9}
                    fill={bulb.color}
                    opacity={isBeatLit ? 0.65 : 0.4}
                  />
                  <circle cx={bulb.cx} cy={bulb.cy + 3} r="4.5" fill={bulb.color} stroke="#ffffff" strokeWidth="0.8" />
                  <circle cx={bulb.cx - 1.2} cy={bulb.cy + 1.8} r="1.2" fill="#ffffff" opacity="0.85" />
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Panoramic 2-Column Room Scene */}
      <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center py-2 sm:py-4">
        <div className="md:col-span-5 text-center md:text-left flex flex-col items-center md:items-start pl-0 md:pl-4 z-20">
          <p className="font-serif-display italic text-[#e56b81] text-base sm:text-lg md:text-xl mb-1 tracking-wide">
            Look who&apos;s having a birthday...
          </p>

          <h2 className="font-serif-display text-[36px] sm:text-[46px] md:text-[52px] leading-[1.05] font-semibold text-[#38282e]">
            Happy Birthday,
          </h2>

          <div className="font-script text-[54px] sm:text-[68px] md:text-[76px] leading-[1.05] text-[#e56b81] my-1 drop-shadow-xs flex items-center gap-2">
            <span className="relative inline-block">
              <span className="relative z-10">{recipientName}</span>
              <span className="absolute bottom-2 left-0 right-0 h-3.5 bg-amber-300/45 -z-0 rounded-full" />
            </span>
            <span className="text-amber-400 text-3xl sm:text-4xl animate-pulse">✦</span>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border border-pink-200/90 shadow-xs text-xs sm:text-sm font-semibold text-[#5c454c] mb-6">
            <span className="w-2.5 h-2.5 rounded-full bg-[#5ec4b6]"></span>
            <span>{birthdayDate}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <button
              onClick={onNext}
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#f06292] via-[#e56b81] to-[#f06292] text-white text-sm sm:text-base font-bold shadow-[0_8px_20px_rgba(229,107,129,0.45)] hover:shadow-[0_12px_28px_rgba(229,107,129,0.55)] hover:scale-105 active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer border border-white/40"
            >
              <span>There&apos;s more</span>
              <span className="text-base">🎁</span>
            </button>

            {showSelfieBooth && (
              <button
                type="button"
                onClick={openPhotoBooth}
                className="px-4 py-3 rounded-full bg-white/90 hover:bg-white text-[#d9526b] text-xs sm:text-sm font-bold border border-pink-200 shadow-sm hover:scale-105 active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer"
                title="Take a birthday party selfie!"
              >
                <span>📸</span>
                <span>Party Selfie</span>
              </button>
            )}
          </div>
        </div>

        <div className="md:col-span-7 relative flex items-end justify-center md:justify-end pr-0 md:pr-4 pt-4 md:pt-0">
          <div className="absolute -top-3 right-1/3 z-20 pointer-events-none select-none">
            <span className="font-handwriting italic text-[#e56b81] text-sm sm:text-base -rotate-6 inline-block select-none drop-shadow-xs">
              yay, you&apos;re here!
            </span>
          </div>

          <div className="relative flex items-end justify-center gap-2 sm:gap-4 max-w-full pb-1 sm:pb-2">
            <div className="w-22 sm:w-28 animate-balloon-drift opacity-95 -mr-5 sm:-mr-7 z-10">
              <Image
                src="/ballon1.webp"
                alt="Pastel Balloons"
                width={130}
                height={200}
                className="w-full h-auto drop-shadow-md select-none"
              />
            </div>

            <div className="relative flex flex-col items-center z-15">
              <div className="flex items-end justify-center gap-3 sm:gap-5 mb-[-2px] z-20">
                {showGiftBox && (
                <div
                  onClick={handleGiftTap}
                  title="Tap the gift box to unbox a mini surprise!"
                  className={`relative w-14 sm:w-16 drop-shadow-md cursor-pointer transition-transform duration-300 ${
                    giftTappedCount === 1
                      ? "scale-110 -rotate-6"
                      : giftTappedCount >= 2
                      ? "scale-115 rotate-3"
                      : "hover:scale-110"
                  }`}
                >
                  {giftTappedCount >= 2 && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white/95 px-2 py-0.5 rounded-full border border-pink-200 shadow-sm text-[10px] font-bold text-[#e56b81] animate-bounce pointer-events-none">
                      🍬 Sweet Surprise!
                    </div>
                  )}
                  <Image src="/gift1.webp" alt="Birthday Gift Box" width={75} height={75} className="w-full h-auto select-none" />
                </div>
                )}
                <div className="w-16 sm:w-20 drop-shadow-md">
                  <Image src="/booke1.webp" alt="Birthday Flowers Bouquet" width={85} height={100} className="w-full h-auto select-none" />
                </div>
              </div>

              <div className="w-52 sm:w-64 h-3.5 bg-[#5ec4b6] rounded-t-lg shadow-sm border border-teal-600/20 relative z-10" />
              <div className="w-52 sm:w-64 h-3.5 bg-white scallop-fringe shadow-xs relative z-10" />
              <div className="w-48 sm:w-58 h-12 sm:h-14 flex justify-between px-4">
                <div className="w-2.5 h-full bg-[#4faea1] rounded-b-sm" />
                <div className="w-2.5 h-full bg-[#4faea1] rounded-b-sm" />
              </div>
              <div className="w-48 sm:w-58 flex justify-between px-3 -mt-1 pointer-events-none">
                <div className="w-6 h-1.5 bg-[#d98a98]/40 blur-[2px] rounded-full" />
                <div className="w-6 h-1.5 bg-[#d98a98]/40 blur-[2px] rounded-full" />
              </div>
            </div>

            <div
              onClick={() => {
                const next = teddyTapCount + 1;
                setTeddyTapCount(next);
                triggerHaptic(next >= 3 ? [15, 25, 15] : 10);
                if (next === 3) onBalloonPop?.();
              }}
              title="Tap Teddy 3 times for a secret hug!"
              className="w-28 sm:w-36 -ml-18 sm:-ml-22 animate-teddy-idle z-25 relative cursor-pointer active:scale-95 transition-transform"
            >
              {teddyTapCount >= 3 && (
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white/95 px-2.5 py-0.5 rounded-full border border-pink-200 shadow-sm text-[10px] font-bold text-[#e56b81] animate-bounce pointer-events-none z-30">
                  💖 Secret Teddy Hug!
                </div>
              )}
              <Image
                src={selectedTeddyImg}
                alt="Party Celebration Teddy"
                width={160}
                height={200}
                className="w-full h-auto drop-shadow-lg select-none"
              />
              <div className="w-20 h-2 bg-[#d98a98]/45 blur-[2px] rounded-full mx-auto -mt-1 pointer-events-none" />
            </div>

            {showBunny && (
            <div className="w-22 sm:w-28 animate-bunny-idle z-20 relative">
              <Image
                src="/teddy-dby-bomb1.webp"
                alt="Party Popper Companion"
                width={130}
                height={160}
                className="w-full h-auto drop-shadow-md select-none"
              />
              <div className="w-16 h-2 bg-[#d98a98]/45 blur-[2px] rounded-full mx-auto -mt-1 pointer-events-none" />
            </div>
            )}

            <div className="hidden sm:block w-16 sm:w-20 animate-balloon-drift -ml-4 z-10" style={{ animationDelay: "2.4s" }}>
              <Image
                src="/ballon1.webp"
                alt="Mini Balloons"
                width={90}
                height={140}
                className="w-full h-auto drop-shadow-sm select-none transform scale-x-[-1]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Webcam Party Selfie Booth Modal */}
      {isBoothOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closePhotoBooth}
        >
          <div
            className="bg-[#fffdf9] rounded-3xl p-5 max-w-xs w-full shadow-2xl border border-pink-200 text-center space-y-3 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closePhotoBooth}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-[#38282e] shadow-md border border-pink-200 font-bold text-sm flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>
            <h3 className="font-serif-display text-xl font-bold text-[#38282e]">
              Birthday Photo Booth 📸
            </h3>

            <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-pink-50 border-2 border-pink-200 flex items-center justify-center">
              {boothError ? (
                <p className="text-xs text-rose-500 px-4">{boothError}</p>
              ) : capturedSelfie ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={capturedSelfie} alt="Captured Birthday Selfie" className="w-full h-full object-cover" />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover transform scale-x-[-1]"
                  />
                  <div className="absolute top-2 inset-x-0 text-center pointer-events-none">
                    <span className="text-3xl drop-shadow-md">🥳</span>
                  </div>
                  <div className="absolute bottom-2 inset-x-3 bg-white/90 rounded-full py-1 px-3 text-[11px] font-bold text-[#e56b81] pointer-events-none shadow-sm">
                    Happy Birthday, {recipientName}! 🎂
                  </div>
                </>
              )}
            </div>

            {!boothError && !capturedSelfie && (
              <button
                type="button"
                onClick={handleCaptureSelfie}
                className="btn-pill-pink w-full py-2.5 text-xs font-bold cursor-pointer"
              >
                📸 Snap Photo!
              </button>
            )}

            {capturedSelfie && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSaveSelfieToPolaroid?.(capturedSelfie);
                    closePhotoBooth();
                  }}
                  className="btn-pill-pink flex-1 py-2 text-[11px] font-bold cursor-pointer"
                >
                  Save to Polaroids 💖
                </button>
                <a
                  href={capturedSelfie}
                  download={`birthday-selfie-${recipientName}.png`}
                  className="btn-pill-cream px-3 py-2 text-[11px] font-bold"
                >
                  📥
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
