"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { triggerHaptic } from "@/utils/haptics";

const SNEAK_HINTS = [
  "Hint #1: Someone spent extra time picking your favorite memories 📸",
  "Hint #2: There is a 3-tier birthday cake waiting for your wish 🎂",
  "Hint #3: A secret scratch-card gift is hidden at the very end ✨",
  "Hint #4: Keep your sound ON when it unlocks for a sweet melody 🎵"
];

export default function CountdownGate({
  targetIso,
  recipientName,
  onUnlock
}) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const [hintIdx, setHintIdx] = useState(0);
  const [poppedBubbles, setPoppedBubbles] = useState([]);

  useEffect(() => {
    const update = () => {
      const diff = new Date(targetIso).getTime() - Date.now();
      if (diff <= 0) {
        onUnlock();
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60)
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetIso, onUnlock]);

  const pad = (n) => String(n).padStart(2, "0");

  const handleDownloadIcs = () => {
    const dt = new Date(targetIso);
    const fmt = (d) =>
      d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const endDt = new Date(dt.getTime() + 30 * 60 * 1000);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//BirthdaySurprise//EN",
      "BEGIN:VEVENT",
      `DTSTART:${fmt(dt)}`,
      `DTEND:${fmt(endDt)}`,
      `SUMMARY:🎂 Unwrap ${recipientName}'s Birthday Surprise!`,
      "DESCRIPTION:Time to open your special birthday surprise!",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `birthday-unlock-${recipientName}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="screen-section active visible flex-col items-center text-center w-full max-w-md mx-auto py-6">
      <div className="w-20 mb-3 animate-float-slow">
        <Image src="/moon1.webp" alt="Moon" width={110} height={110} className="w-full h-auto drop-shadow-md select-none" />
      </div>
      <p className="font-serif-display italic text-[#e56b81] text-lg mb-1">
        Almost time, {recipientName}... ✦
      </p>
      <h2 className="font-serif-display text-[30px] sm:text-[36px] font-semibold text-[#38282e] mb-4 leading-tight">
        Your surprise unlocks in
      </h2>

      <div className="grid grid-cols-4 gap-2.5 w-full max-w-[320px] mb-5">
        {[
          { val: pad(timeLeft.days), label: "Days" },
          { val: pad(timeLeft.hours), label: "Hours" },
          { val: pad(timeLeft.mins), label: "Mins" },
          { val: pad(timeLeft.secs), label: "Secs" }
        ].map((box, idx) => (
          <div key={idx} className="bg-white/90 border border-pink-200 rounded-2xl py-3 px-2 shadow-sm">
            <div className="font-serif-display text-2xl sm:text-3xl font-bold text-[#e56b81]">
              {box.val}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#7c676e]">
              {box.label}
            </div>
          </div>
        ))}
      </div>

      {/* Sneak-Peek Teaser Hint */}
      <button
        type="button"
        onClick={() => {
          setHintIdx((prev) => (prev + 1) % SNEAK_HINTS.length);
          triggerHaptic(12);
        }}
        className="w-full max-w-[320px] mb-4 px-3.5 py-2.5 rounded-2xl bg-white/85 hover:bg-white border border-pink-200/80 shadow-2xs text-[11px] font-medium text-[#5c454c] cursor-pointer transition-all"
      >
        <span className="block">{SNEAK_HINTS[hintIdx]}</span>
        <span className="text-[9.5px] font-bold text-[#e56b81] mt-0.5 block">
          Tap for next sneak-peek hint 👀
        </span>
      </button>

      {/* Mini Pastel Bubble-Wrap Pop While Waiting */}
      <div className="w-full max-w-[320px] mb-4 p-3 rounded-2xl bg-white/75 border border-pink-200/70 shadow-2xs">
        <div className="flex items-center justify-between text-[10px] font-bold text-[#7c676e] mb-2">
          <span>🫧 Wait-Time Bubble Pop ({poppedBubbles.length}/8)</span>
          {poppedBubbles.length === 8 && (
            <button
              type="button"
              onClick={() => setPoppedBubbles([])}
              className="text-[#e56b81] hover:underline cursor-pointer"
            >
              Reset ↻
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
            const popped = poppedBubbles.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (popped) return;
                  triggerHaptic(14);
                  setPoppedBubbles((prev) => [...prev, idx]);
                }}
                className={`h-8 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                  popped
                    ? "bg-pink-50/40 border-pink-100 text-pink-300 scale-90"
                    : "bg-gradient-to-br from-white to-pink-100 border-pink-200 text-[#e56b81] shadow-xs hover:scale-105 active:scale-90"
                }`}
              >
                {popped ? "✨" : "🫧"}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownloadIcs}
        className="btn-pill-cream px-4 py-2 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer mb-2"
      >
        <span>📅 Add Unlock Reminder (.ics)</span>
      </button>

      <p className="text-[11px] text-[#7c676e] max-w-[260px]">
        Come back when the clock hits zero to unwrap your birthday magic!
      </p>
    </section>
  );
}
