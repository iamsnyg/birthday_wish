"use client";

import { useState, useRef, useEffect } from "react";
import { triggerHaptic } from "@/utils/haptics";

const WHEEL_PRIZES = [
  "Free Boba 🧋",
  "Movie Pick 🎬",
  "Big Hug 🤗",
  "Ice Cream 🍦",
  "No Chores 👑",
  "Cake Slice 🍰"
];

const SMILE_SLIPS = [
  "Your laugh literally makes every room 10x brighter. ✨",
  "You have elite main-character energy — never change! 🌟",
  "Thank you for always showing up when it matters most. 💖",
  "Officially the coolest human born on this day. 🏆",
  "Here's to 365 days of slow mornings and big wins! ☀️"
];

const ROAST_SLIPS = [
  "Another year older, still haven't shared your fries. 🍟😈",
  "Happy Birthday! Your back probably hurts reading this. 💀🎂",
  "Certified drama queen/king since birth — never change! 👑",
  "You're not old, you're just 'vintage limited edition' 📼😂",
  "Cake calories don't count today (but tomorrow they do) 🍰🔥"
];

export default function FinaleExtrasModal({
  activeExtra,
  onClose,
  recipientName,
  senderName,
  wheelPrizes = WHEEL_PRIZES,
  jarNotes = SMILE_SLIPS
}) {
  const prizesList = wheelPrizes.length > 0 ? wheelPrizes : WHEEL_PRIZES;
  const notesList = jarNotes.length > 0 ? jarNotes : SMILE_SLIPS;
  // Wheel state
  const [wheelAngle, setWheelAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wonPrize, setWonPrize] = useState("");

  // Jar state
  const [jarIndex, setJarIndex] = useState(0);
  const [jarMode, setJarMode] = useState("sweet"); // "sweet" | "roast"

  // Vinyl state
  const [isSpinningVinyl, setIsSpinningVinyl] = useState(true);

  // Doodle canvas state
  const doodleCanvasRef = useRef(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    if (activeExtra !== "doodle" || !doodleCanvasRef.current) return;
    const canvas = doodleCanvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fffcf7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#e56b81";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, [activeExtra]);

  if (!activeExtra) return null;

  const handleSpinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setWonPrize("");
    triggerHaptic(15);
    const extraTurns = 1440 + Math.floor(Math.random() * 360);
    const nextAngle = wheelAngle + extraTurns;
    setWheelAngle(nextAngle);
    setTimeout(() => {
      const normalized = (360 - (nextAngle % 360)) % 360;
      const sliceIdx = Math.floor((normalized / 360) * prizesList.length) % prizesList.length;
      setWonPrize(prizesList[sliceIdx]);
      setIsSpinning(false);
      triggerHaptic([20, 30, 20]);
    }, 3200);
  };

  const getCanvasPoint = (e) => {
    const canvas = doodleCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const startDraw = (e) => {
    if (!doodleCanvasRef.current) return;
    isDrawingRef.current = true;
    const ctx = doodleCanvasRef.current.getContext("2d");
    const pt = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const moveDraw = (e) => {
    if (!isDrawingRef.current || !doodleCanvasRef.current) return;
    const ctx = doodleCanvasRef.current.getContext("2d");
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const endDraw = () => {
    isDrawingRef.current = false;
  };

  const downloadDoodle = () => {
    if (!doodleCanvasRef.current) return;
    const a = document.createElement("a");
    a.download = `doodle-from-${recipientName}.png`;
    a.href = doodleCanvasRef.current.toDataURL("image/png");
    a.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#fffdf9] rounded-3xl p-5 max-w-xs w-full shadow-2xl border border-pink-200 text-center space-y-3 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-[#38282e] shadow-md border border-pink-200 font-bold text-sm flex items-center justify-center cursor-pointer"
        >
          ✕
        </button>

        {activeExtra === "wheel" && (
          <>
            <h3 className="font-serif-display text-lg font-bold text-[#38282e]">
              🎡 Spin the Birthday Wheel
            </h3>
            <div className="relative w-44 h-44 mx-auto my-2">
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 text-lg drop-shadow">
                🔻
              </div>
              <div
                className="w-full h-full rounded-full border-4 border-white shadow-lg"
                style={{
                  background:
                    "conic-gradient(#fda4af 0deg 60deg, #fde047 60deg 120deg, #a5f3fc 120deg 180deg, #d8b4fe 180deg 240deg, #bbf7d0 240deg 300deg, #fed7aa 300deg 360deg)",
                  transform: `rotate(${wheelAngle}deg)`,
                  transition: "transform 3.2s cubic-bezier(0.17, 0.67, 0.14, 1)"
                }}
              />
            </div>
            {wonPrize && (
              <p className="text-xs font-bold text-[#e56b81] bg-pink-50 py-1.5 px-3 rounded-full border border-pink-200">
                🎉 You won: {wonPrize}
              </p>
            )}
            <button
              type="button"
              onClick={handleSpinWheel}
              disabled={isSpinning}
              className="btn-pill-pink w-full py-2 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {isSpinning ? "Spinning..." : "Spin Now! ✨"}
            </button>
          </>
        )}

        {activeExtra === "jar" && (
          <>
            <h3 className="font-serif-display text-lg font-bold text-[#38282e]">
              {jarMode === "sweet" ? "🫙 Jar of Smiles" : "😈 Bestie Roast Jar"}
            </h3>
            <div className="flex justify-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setJarMode("sweet");
                  setJarIndex(0);
                }}
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer border ${
                  jarMode === "sweet"
                    ? "bg-pink-500 text-white border-transparent"
                    : "bg-white text-slate-600 border-pink-200"
                }`}
              >
                😇 Sweet
              </button>
              <button
                type="button"
                onClick={() => {
                  setJarMode("roast");
                  setJarIndex(0);
                }}
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer border ${
                  jarMode === "roast"
                    ? "bg-amber-500 text-white border-transparent"
                    : "bg-white text-slate-600 border-amber-200"
                }`}
              >
                😈 Roast
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-pink-50/90 border border-pink-200 text-xs italic text-[#4c393f] min-h-[76px] flex items-center justify-center">
              &ldquo;
              {jarMode === "sweet"
                ? notesList[jarIndex % notesList.length]
                : ROAST_SLIPS[jarIndex % ROAST_SLIPS.length]}
              &rdquo;
            </div>
            <button
              type="button"
              onClick={() => {
                const len = jarMode === "sweet" ? notesList.length : ROAST_SLIPS.length;
                setJarIndex((prev) => (prev + 1) % len);
                triggerHaptic(12);
              }}
              className="btn-pill-pink w-full py-2 text-xs font-bold cursor-pointer"
            >
              {jarMode === "sweet" ? "Pull Another Note 💌" : "Roast Me Again 🔥"}
            </button>
          </>
        )}

        {activeExtra === "vinyl" && (
          <>
            <h3 className="font-serif-display text-lg font-bold text-[#38282e]">
              💿 {recipientName}&apos;s Bday Mix
            </h3>
            <div className="flex justify-center py-2">
              <div
                className={`w-32 h-32 rounded-full bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 border-4 border-pink-200 shadow-xl flex items-center justify-center ${
                  isSpinningVinyl ? "animate-vinyl-spin" : ""
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-[#e56b81] border-2 border-white flex items-center justify-center text-[10px] font-bold text-white">
                  SIDE A
                </div>
              </div>
            </div>
            <p className="text-[11px] text-[#6d575e]">
              Dedicated by {senderName} • Track 01: &ldquo;Main Character Era&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setIsSpinningVinyl((prev) => !prev)}
              className="btn-pill-cream w-full py-2 text-xs font-bold cursor-pointer"
            >
              {isSpinningVinyl ? "⏸ Pause Record" : "▶ Spin Record"}
            </button>
          </>
        )}

        {activeExtra === "doodle" && (
          <>
            <h3 className="font-serif-display text-lg font-bold text-[#38282e]">
              ✍️ Sign &amp; Doodle Note
            </h3>
            <canvas
              ref={doodleCanvasRef}
              width={260}
              height={160}
              onMouseDown={startDraw}
              onMouseMove={moveDraw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={moveDraw}
              onTouchEnd={endDraw}
              className="w-full rounded-2xl border-2 border-pink-200 touch-none cursor-crosshair bg-[#fffcf7]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const ctx = doodleCanvasRef.current?.getContext("2d");
                  if (ctx) {
                    ctx.fillStyle = "#fffcf7";
                    ctx.fillRect(0, 0, 260, 160);
                  }
                }}
                className="btn-pill-cream flex-1 py-2 text-[11px] font-bold cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={downloadDoodle}
                className="btn-pill-pink flex-1 py-2 text-[11px] font-bold cursor-pointer"
              >
                Save PNG 💾
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
