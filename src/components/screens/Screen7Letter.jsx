"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";

export default function Screen7Letter({
  birthdayDate,
  recipientName,
  senderName,
  letterContent,
  voiceNoteUrl,
  studioConfig = {},
  onVoicePlayChange,
  onNext,
  isExiting
}) {
  const useInkFlow = studioConfig.s7InkFlow !== false;
  const showWaxSeal = studioConfig.s7WaxSeal !== false;
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [visibleParas, setVisibleParas] = useState(1);
  const [openWhenKey, setOpenWhenKey] = useState(null);
  const voiceAudioRef = useRef(null);

  useEffect(() => {
    if (visibleParas >= letterContent.length) return;
    const timer = setTimeout(() => {
      setVisibleParas((prev) => Math.min(letterContent.length, prev + 1));
    }, 750);
    return () => clearTimeout(timer);
  }, [visibleParas, letterContent.length]);

  const toggleVoiceNote = () => {
    if (!voiceAudioRef.current) return;
    if (isPlayingVoice) {
      voiceAudioRef.current.pause();
      setIsPlayingVoice(false);
      onVoicePlayChange?.(false);
    } else {
      voiceAudioRef.current
        .play()
        .then(() => {
          setIsPlayingVoice(true);
          onVoicePlayChange?.(true);
        })
        .catch(() => {});
    }
  };

  return (
    <section className={`screen-section active visible ${isExiting ? "exiting" : ""} flex-col items-center w-full max-w-[440px] mx-auto px-2 relative`}>
      {/* Surrounding Floating Stars, Pastel Clouds & Ribbons */}
      <div className="absolute -top-6 -left-6 w-11 h-11 pointer-events-none animate-float-slow opacity-90 z-20">
        <Image src="/blue-star1.webp" alt="Blue Star" width={44} height={44} className="w-full h-auto drop-shadow-sm select-none" />
      </div>
      <div className="absolute top-28 -left-7 w-8 h-8 pointer-events-none animate-twinkle opacity-85 z-20">
        <Image src="/heart1.webp" alt="Heart" width={32} height={32} className="w-full h-auto drop-shadow-sm select-none" />
      </div>
      <div className="absolute top-1/2 -right-6 w-9 h-9 pointer-events-none animate-float-gentle opacity-85 z-20">
        <Image src="/simple-ribbon1.webp" alt="Ribbon" width={36} height={36} className="w-full h-auto drop-shadow-sm select-none rotate-12" />
      </div>
      <div className="absolute bottom-20 -right-7 w-16 pointer-events-none opacity-45 animate-float-slow z-0">
        <Image src="/cloud1.webp" alt="Cloud" width={70} height={45} className="w-full h-auto select-none" />
      </div>

      <div className="relative w-full mb-7 z-10">
        <div className="absolute inset-0 bg-[#f9e6eb]/90 rounded-[24px] rotate-2 translate-x-1 translate-y-1.5 border border-pink-200/70 shadow-sm pointer-events-none" />
        <div className="absolute inset-0 bg-[#fff5eb]/90 rounded-[24px] -rotate-1 -translate-x-1 translate-y-1 border border-amber-100/80 shadow-sm pointer-events-none" />

        <div className="lined-paper relative w-full rounded-[24px] px-7 sm:px-9 pt-8 pb-7 text-left border border-pink-200/80 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.065] mix-blend-multiply select-none">
            <Image src="/pray-teddy1.webp" alt="" width={250} height={280} className="w-[230px] h-auto object-contain translate-y-4" />
          </div>
          <div className="absolute -bottom-6 -right-6 w-36 pointer-events-none opacity-[0.08] -rotate-12 mix-blend-multiply select-none">
            <Image src="/latter1.webp" alt="" width={150} height={120} className="w-full h-auto" />
          </div>

          <div className="absolute inset-2.5 rounded-[18px] border border-pink-200/50 pointer-events-none" />

          <svg className="absolute top-3.5 left-3.5 w-14 h-14 text-[#e56b81]/35 pointer-events-none" viewBox="0 0 60 60" fill="none">
            <path d="M 4 38 C 4 14, 14 4, 38 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 10 28 C 12 16, 18 12, 28 10" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2.5" />
            <path d="M 16 14 C 14 10, 18 8, 20 12 C 22 8, 26 10, 22 14 C 20 16, 18 16, 16 14 Z" fill="currentColor" opacity="0.5" />
            <path d="M 42 6 L 43.5 10 L 47.5 11.5 L 43.5 13 L 42 17 L 40.5 13 L 36.5 11.5 L 40.5 10 Z" fill="#f59e0b" opacity="0.6" />
          </svg>

          <svg className="absolute bottom-3.5 right-3.5 w-14 h-14 text-[#e56b81]/35 pointer-events-none rotate-180" viewBox="0 0 60 60" fill="none">
            <path d="M 4 38 C 4 14, 14 4, 38 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 10 28 C 12 16, 18 12, 28 10" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2.5" />
            <path d="M 42 6 L 43.5 10 L 47.5 11.5 L 43.5 13 L 42 17 L 40.5 13 L 36.5 11.5 L 40.5 10 Z" fill="#f59e0b" opacity="0.55" />
          </svg>

          <svg className="absolute top-28 right-6 w-5 h-5 text-amber-400/50 pointer-events-none animate-twinkle" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14 9L21 11L14 13L12 20L10 13L3 11L10 9L12 2Z" />
          </svg>
          <svg className="absolute bottom-28 left-5 w-4 h-4 text-pink-400/45 pointer-events-none animate-twinkle" style={{ animationDelay: "0.7s" }} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14 9L21 11L14 13L12 20L10 13L3 11L10 9L12 2Z" />
          </svg>
          <svg className="absolute top-1/2 left-4 w-3.5 h-3.5 text-amber-300/60 pointer-events-none" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="12" r="3.5" />
          </svg>

          <div className="relative z-10 pr-16 mb-5 pb-3.5">
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-pink-50/90 border border-pink-200/70 text-[10px] font-semibold tracking-wider uppercase text-[#d85a72]">
                {birthdayDate}
              </span>
              <svg className="w-7 h-6 text-[#e56b81] drop-shadow-xs" viewBox="0 0 28 24" fill="none">
                <rect x="2" y="2" width="24" height="20" rx="2" fill="#fff5f7" stroke="#fbcfe8" strokeWidth="1.2" strokeDasharray="2 1.5" />
                <path d="M14 16.5C14 16.5 9.5 13.4 9.5 10.3C9.5 8.8 10.7 7.6 12.1 7.6C13 7.6 13.7 8.1 14 8.8C14.3 8.1 15 7.6 15.9 7.6C17.3 7.6 18.5 8.8 18.5 10.3C18.5 13.4 14 16.5 14 16.5Z" fill="#e56b81" />
              </svg>
            </div>
            <p className="font-serif-display italic text-[#e56b81] text-sm sm:text-base mb-0.5">
              a letter, just for you
            </p>
            <h2 className="font-serif-display text-[30px] sm:text-[34px] leading-tight font-semibold text-[#38282e]">
              For you, <span className="font-script text-[38px] sm:text-[42px] text-[#e56b81] font-normal">{recipientName}</span>
            </h2>

            <div className="mt-3 flex items-center gap-2 text-pink-300/80">
              <div className="h-[1px] flex-1 bg-linear-to-r from-pink-200/90 to-transparent" />
              <svg className="w-4 h-4 text-[#e56b81]/70 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L14 9L21 11L14 13L12 20L10 13L3 11L10 9L12 2Z" />
              </svg>
              <div className="h-[1px] flex-1 bg-linear-to-l from-pink-200/90 to-transparent" />
            </div>
          </div>

          <div className="relative z-10 space-y-4 text-[13.5px] sm:text-[14.5px] leading-[1.78] text-[#4c393f]">
            {(useInkFlow ? letterContent.slice(0, visibleParas) : letterContent).map((paragraph, idx) => {
              if (idx === 0 && paragraph.length > 0) {
                const firstChar = paragraph.charAt(0);
                const rest = paragraph.slice(1);
                return (
                  <p key={idx} className="transition-opacity duration-500">
                    <span className="float-left font-serif-display text-[44px] leading-[0.82] pr-2.5 pt-1 text-[#e56b81] font-semibold drop-shadow-[0_1px_1px_rgba(229,107,129,0.18)]">
                      {firstChar}
                    </span>
                    {rest}
                  </p>
                );
              }
              return (
                <p key={idx} className={`transition-opacity duration-500 ${idx === letterContent.length - 1 ? "font-medium text-[#38282e]" : ""}`}>
                  {paragraph}
                </p>
              );
            })}
            {useInkFlow && visibleParas < letterContent.length && (
              <button
                type="button"
                onClick={() => setVisibleParas(letterContent.length)}
                className="text-[11px] font-semibold text-[#e56b81] hover:underline cursor-pointer"
              >
                Show full letter ⏩
              </button>
            )}
          </div>

          <div className="relative z-10 mt-6 pt-4 border-t border-pink-100/80 flex items-center justify-between">
            {showWaxSeal ? (
              <div className="flex items-center gap-2.5">
                <div className="wax-seal-badge w-9 h-9 rounded-full flex items-center justify-center text-white text-sm select-none">
                  ♥
                </div>
                <span className="text-[11px] font-serif-display italic text-[#9b8289]">
                  sealed with love
                </span>
              </div>
            ) : <div />}
            <div className="text-right pr-1">
              <p className="font-serif-display italic text-xs sm:text-sm text-[#8a7077]">with love,</p>
              <p className="font-script text-3xl sm:text-[34px] text-[#e56b81] leading-none mt-0.5">{senderName}</p>
            </div>
          </div>

          {/* Open When... Mini Envelopes */}
          <div className="relative z-10 mt-4 pt-3 border-t border-pink-100/80 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#9b8289]">
              💌 Open When...
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "sad", label: "🥺 You feel low", note: `Hey ${recipientName}, remember you are loved way more than you realize. Take a deep breath — better days are already on the way! 💖` },
                { id: "bored", label: "😴 You're bored", note: `Text ${senderName} right now for an emergency meme, chai, or random 2 AM plan! ☕😂` },
                { id: "happy", label: "😊 You're smiling", note: `That smile suits you best! Screenshot this moment and keep shining all year! ✨` }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setOpenWhenKey(openWhenKey === item.id ? null : item.id)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border cursor-pointer transition-all ${
                    openWhenKey === item.id
                      ? "bg-[#e56b81] text-white border-transparent"
                      : "bg-pink-50/80 text-[#5c454c] border-pink-200 hover:bg-pink-100/80"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {openWhenKey && (
              <p className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] italic text-[#4c393f]">
                {openWhenKey === "sad"
                  ? `Hey ${recipientName}, remember you are loved way more than you realize. Take a deep breath — better days are already on the way! 💖`
                  : openWhenKey === "bored"
                  ? `Text ${senderName} right now for an emergency meme, chai, or random 2 AM plan! ☕😂`
                  : `That smile suits you best! Screenshot this moment and keep shining all year! ✨`}
              </p>
            )}
          </div>

          {voiceNoteUrl && (
            <div className="relative z-10 mt-4 p-3 rounded-2xl bg-pink-50/85 border border-pink-200/80 flex items-center justify-between gap-3 shadow-2xs">
              <audio
                ref={voiceAudioRef}
                src={voiceNoteUrl}
                onEnded={() => {
                  setIsPlayingVoice(false);
                  onVoicePlayChange?.(false);
                }}
              />
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-lg shrink-0">🎙️</span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#38282e] truncate">
                    Voice Message from {senderName}
                  </p>
                  <p className="text-[10px] text-[#7c676e]">
                    {isPlayingVoice ? "Playing special note..." : "Tap play to listen ♪"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleVoiceNote}
                className="px-3.5 py-1.5 rounded-full bg-[#e56b81] hover:bg-[#d9526b] text-white text-xs font-bold shadow-xs cursor-pointer shrink-0 transition-all"
              >
                {isPlayingVoice ? "⏸ Pause" : "▶ Play"}
              </button>
            </div>
          )}
        </div>

        <div className="absolute -top-8 -right-4 w-24 sm:w-28 pointer-events-none drop-shadow-[0_10px_18px_rgba(140,80,95,0.22)] animate-float-gentle z-20">
          <Image src="/booke1.webp" alt="Floral Bouquet" width={120} height={120} className="w-full h-auto select-none" />
        </div>

        <div className="absolute -bottom-3.5 -left-2.5 w-9 h-9 pointer-events-none drop-shadow-sm z-20 animate-twinkle">
          <Image src="/yellow-star1.webp" alt="Star" width={36} height={36} className="select-none" />
        </div>
      </div>

      <button
        onClick={onNext}
        className="btn-surprise-pill group cursor-pointer animate-float-gentle"
        title="One last thing"
      >
        <div className="btn-surprise-stitch" />
        <div className="btn-surprise-orb relative z-10">
          <span className="text-base select-none">🎂</span>
        </div>
        <span className="font-sans font-bold text-white text-base sm:text-lg tracking-wide drop-shadow-[0_1px_2px_rgba(160,30,65,0.35)] px-2 relative z-10">
          One last thing
        </span>
        <div className="relative flex items-center justify-center shrink-0 w-7 h-7 mr-1 z-10">
          <svg className="w-5 h-5 text-[#facc15] drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)] group-hover:rotate-12 transition-transform duration-300" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.3 14.7L1.5 12L9.3 9.3L12 1.5Z"/>
          </svg>
        </div>
      </button>
    </section>
  );
}
