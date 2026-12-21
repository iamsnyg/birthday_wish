"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { triggerHaptic } from "@/utils/haptics";
import { downloadNewspaperCover, downloadTimeCapsuleReceipt, downloadBoardingPass } from "@/utils/finaleExports";

const FinaleExtrasModal = dynamic(() => import("@/components/screens/FinaleExtrasModal"), {
  ssr: false
});

const FORTUNES = [
  "Plot twist: This year is officially your best era yet! ✨",
  "A spontaneous trip & extra cake are in your near future. 🍰",
  "Your main-character energy will attract amazing news soon! 🌟",
  "Expect unexpected laughs, cozy nights, and big wins. 💖"
];

export default function Screen8Finale({
  selectedFinaleTeddyImg,
  selectedTeddyImg,
  polaroidPhotos,
  recipientName,
  senderName,
  birthdayDate,
  letterContent,
  giftVoucherText,
  giftType = "voucher",
  studioConfig = {},
  onReplay,
  isExiting
}) {
  const cfg = {
    s8ScratchCard: true,
    s8Fireworks: true,
    s8WhatsappHug: true,
    s8Keepsake: true,
    s8Story: true,
    s8Newspaper: true,
    s8FortuneCookie: true,
    s8TimeCapsule: true,
    s8Wheel: true,
    s8Jar: true,
    s8Vinyl: true,
    s8Doodle: true,
    ...studioConfig
  };
  const scratchCanvasRef = useRef(null);
  const fireworksCanvasRef = useRef(null);
  const fireworksParticlesRef = useRef([]);
  const fireworksRafRef = useRef(null);
  const isScratchingRef = useRef(false);
  const [scratchRevealed, setScratchRevealed] = useState(false);
  const [giftClaimed, setGiftClaimed] = useState(false);
  const [copiedGiftCode, setCopiedGiftCode] = useState(false);
  const [cookieTaps, setCookieTaps] = useState(0);
  const [isCapsuleOpen, setIsCapsuleOpen] = useState(false);
  const [capsuleNote, setCapsuleNote] = useState("");
  const [activeExtra, setActiveExtra] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [showReplyBox, setShowReplyBox] = useState(false);

  // Initialize Golden Scratch Card
  useEffect(() => {
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#fde047");
    grad.addColorStop(0.5, "#f59e0b");
    grad.addColorStop(1, "#fbbf24");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ SCRATCH TO REVEAL YOUR GIFT ✨", w / 2, h / 2 + 4);
  }, []);

  // Interactive Tap-to-Launch Fireworks Engine
  useEffect(() => {
    const canvas = fireworksCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = ["#fb7185", "#fbbf24", "#fde047", "#c084fc", "#38bdf8", "#34d399"];

    const renderFireworks = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      fireworksParticlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.vx *= 0.985;
        p.life -= 0.018;
        if (p.life > 0) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      fireworksParticlesRef.current = fireworksParticlesRef.current.filter((p) => p.life > 0);
      if (fireworksParticlesRef.current.length > 0) {
        fireworksRafRef.current = requestAnimationFrame(renderFireworks);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        fireworksRafRef.current = null;
      }
    };

    const launchBurst = (x, y) => {
      const baseColor = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 28; i++) {
        const angle = (i / 28) * Math.PI * 2 + Math.random() * 0.15;
        const speed = Math.random() * 4.2 + 1.5;
        fireworksParticlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          size: Math.random() * 3.5 + 2,
          color: i % 3 === 0 ? "#ffffff" : baseColor,
          life: 1
        });
      }
      if (!fireworksRafRef.current) {
        fireworksRafRef.current = requestAnimationFrame(renderFireworks);
      }
    };

    // Launch 2 gentle welcome bursts
    launchBurst(window.innerWidth * 0.28, window.innerHeight * 0.28);
    setTimeout(() => launchBurst(window.innerWidth * 0.72, window.innerHeight * 0.24), 450);

    const onPointerDown = (e) => {
      if (e.target.closest("button, input, canvas.scratch-surface")) return;
      launchBurst(e.clientX, e.clientY);
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      if (fireworksRafRef.current) cancelAnimationFrame(fireworksRafRef.current);
    };
  }, []);

  const scratchAt = (clientX, clientY) => {
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    for (let i = 3; i < imgData.length; i += 16) {
      if (imgData[i] < 128) cleared++;
    }
    if (cleared / (imgData.length / 16) > 0.42 && !scratchRevealed) {
      setScratchRevealed(true);
      triggerHaptic([25, 40, 25]);
    }
  };

  const handleCopyGiftCode = async () => {
    try {
      await navigator.clipboard.writeText(giftVoucherText || "");
      setCopiedGiftCode(true);
      triggerHaptic(15);
      setTimeout(() => setCopiedGiftCode(false), 2000);
    } catch {}
  };

  const handleSendThankYou = () => {
    const note = replyText.trim() || `Thank you so much ${senderName} for this adorable birthday surprise! Loved every bit of it! 💖🎂`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(note)}`;
    window.open(url, "_blank");
  };

  const handleSaveKeepsakeCard = async (format = "classic") => {
    const isStory = format === "story";
    const W = isStory ? 1080 : 720;
    const H = isStory ? 1920 : 1080;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#fff8f9");
    bg.addColorStop(0.5, "#fce7f3");
    bg.addColorStop(1, "#f3e8ff");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const pad = isStory ? 56 : 40;
    ctx.fillStyle = "#fffcf7";
    ctx.strokeStyle = "#fbcfe8";
    ctx.lineWidth = isStory ? 6 : 4;
    ctx.beginPath();
    ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, isStory ? 44 : 32);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e56b81";
    ctx.font = `italic ${isStory ? 34 : 24}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.fillText(`Birthday Keepsake · ${birthdayDate || "Special Day"}`, W / 2, isStory ? 155 : 108);

    ctx.fillStyle = "#38282e";
    ctx.font = `bold ${isStory ? 62 : 44}px Georgia, serif`;
    ctx.fillText(`Happy Birthday, ${recipientName}!`, W / 2, isStory ? 240 : 166);

    // Draw up to 4 Polaroid Thumbnails
    const defaultSrcs = [selectedTeddyImg || "/teddy-gift1.webp", "/moon1.webp", "/cake1.webp", selectedFinaleTeddyImg || "/ballon teady1.webp"];
    const thumbs = (polaroidPhotos || []).slice(0, 4);
    const loadImg = (src) =>
      new Promise((resolve) => {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    const loadedImgs = await Promise.all(
      thumbs.map((p, idx) => loadImg(p.customSrc || defaultSrcs[idx % defaultSrcs.length]))
    );

    const cardW = isStory ? 205 : 128;
    const cardH = isStory ? 236 : 146;
    const gap = isStory ? 20 : 14;
    const startX = W / 2 - (thumbs.length * cardW + (thumbs.length - 1) * gap) / 2;
    const thumbY = isStory ? 310 : 198;
    thumbs.forEach((p, idx) => {
      const x = startX + idx * (cardW + gap);
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#fbcfe8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, thumbY, cardW, cardH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = p.bg || "#fdf2d6";
      ctx.fillRect(x + 10, thumbY + 10, cardW - 20, cardH - 46);

      const loaded = loadedImgs[idx];
      if (loaded) {
        ctx.drawImage(loaded, x + 10, thumbY + 10, cardW - 20, cardH - 46);
      }

      ctx.fillStyle = "#4f3b41";
      ctx.font = `italic ${isStory ? 18 : 13}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.fillText((p.caption || "").slice(0, 16), x + cardW / 2, thumbY + cardH - 14);
      ctx.restore();
    });

    // Letter excerpt
    ctx.fillStyle = "#4c393f";
    ctx.font = `${isStory ? 30 : 20}px Georgia, serif`;
    ctx.textAlign = "left";
    const fullText = (letterContent || []).join(" ");
    const words = fullText.split(" ");
    let line = "";
    let y = isStory ? 660 : 400;
    const maxLineW = isStory ? 840 : 550;
    const maxLetterY = isStory ? 1380 : 785;
    const lineStep = isStory ? 48 : 32;
    const leftX = isStory ? 120 : 85;
    for (let i = 0; i < words.length && y < maxLetterY; i++) {
      const testLine = line + words[i] + " ";
      if (ctx.measureText(testLine).width > maxLineW) {
        ctx.fillText(line.trim(), leftX, y);
        line = words[i] + " ";
        y += lineStep;
      } else {
        line = testLine;
      }
    }
    if (y < maxLetterY && line.trim()) ctx.fillText(line.trim(), leftX, y);

    // Gift Voucher Box
    const boxY = isStory ? 1450 : 820;
    const boxW = isStory ? 840 : 550;
    const boxH = isStory ? 130 : 88;
    ctx.fillStyle = "#fffbeb";
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = isStory ? 4 : 2.5;
    ctx.beginPath();
    ctx.roundRect(leftX, boxY, boxW, boxH, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#b45309";
    ctx.font = `bold ${isStory ? 24 : 16}px sans-serif`;
    ctx.textAlign = "center";
    const giftHeader =
      giftType === "code" ? "🎟️ SECRET GIFT CODE" : giftType === "playlist" ? "🎵 SECRET PLAYLIST" : "🎁 GIFT VOUCHER";
    ctx.fillText(giftHeader, W / 2, boxY + (isStory ? 48 : 32));

    ctx.fillStyle = "#38282e";
    ctx.font = `bold ${isStory ? 32 : 22}px sans-serif`;
    ctx.fillText(giftVoucherText || "1 Free Coffee Date & Movie Night ☕🎬", W / 2, boxY + (isStory ? 98 : 66));

    // Wax Seal Emblem
    const sealX = W - (isStory ? 160 : 115);
    const sealY = isStory ? 1715 : 968;
    const sealR = isStory ? 42 : 28;
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.arc(sealX, sealY, sealR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fda4af";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${isStory ? 22 : 14}px Georgia, serif`;
    ctx.fillText("💖", sealX, sealY + (isStory ? 8 : 5));

    ctx.fillStyle = "#e56b81";
    ctx.font = `italic ${isStory ? 40 : 28}px Georgia, serif`;
    ctx.fillText(`— with love, ${senderName}`, W / 2, isStory ? 1725 : 976);

    const a = document.createElement("a");
    a.download = `keepsake-${isStory ? "story-" : ""}${recipientName}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  return (
    <section className={`screen-section active visible ${isExiting ? "exiting" : ""} flex-col items-center text-center w-full relative pb-4`}>
      {/* Tap-to-Launch Fireworks Canvas */}
      {cfg.s8Fireworks && <canvas ref={fireworksCanvasRef} className="fixed inset-0 pointer-events-none z-30" />}

      <div className="w-[165px] sm:w-[195px] mb-2 animate-float-slow relative z-10">
        <Image
          src={selectedFinaleTeddyImg}
          alt="Teddy with Balloon"
          width={220}
          height={260}
          priority
          className="w-full h-auto drop-shadow-[0_16px_30px_rgba(148,96,110,0.22)] select-none"
        />
      </div>

      <h2 className="font-serif-display text-[34px] sm:text-[40px] leading-[1.05] font-semibold text-[#38282e] relative z-10">
        Happy Birthday,
      </h2>
      <div className="font-script text-[50px] sm:text-[56px] leading-[1.05] text-[#e56b81] mb-1.5 relative z-10">
        <span>{recipientName}</span>! <span className="text-3xl align-middle">🎂</span>
      </div>

      <p className="text-xs sm:text-sm text-[#6d575e] max-w-[280px] mb-1 relative z-10">
        May this year bring you countless little reasons to smile.
      </p>
      <p className="font-serif-display italic text-base text-[#8c7279] mb-4 relative z-10">
        — with love, <span>{senderName}</span>
      </p>

      {/* Interactive Golden Scratch-to-Reveal Gift Voucher / Code / Playlist */}
      {cfg.s8ScratchCard && (
      <div className="relative w-full max-w-[290px] min-h-[76px] rounded-2xl overflow-hidden border-2 border-amber-300 bg-white shadow-md mb-3 flex items-center justify-center px-3 py-2 z-20">
        <div className="text-center select-none w-full">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
            {giftType === "code"
              ? "🎟️ Secret Gift Code"
              : giftType === "playlist"
              ? "🎵 Secret Playlist / Link"
              : "🎁 Birthday Gift Voucher"}
          </p>
          <p className="text-xs sm:text-sm font-bold text-[#38282e] mt-0.5 break-all">
            {giftVoucherText || "1 Free Coffee Date & Movie Night ☕🎬"}
          </p>
          {scratchRevealed && giftType === "code" && (
            <button
              type="button"
              onClick={handleCopyGiftCode}
              className="mt-1.5 px-3 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold cursor-pointer transition-all"
            >
              {copiedGiftCode ? "Copied ✓" : "Copy Code 📋"}
            </button>
          )}
          {scratchRevealed && giftType === "playlist" && (
            <a
              href={
                /^https?:\/\//i.test(giftVoucherText || "")
                  ? giftVoucherText
                  : `https://open.spotify.com/search/${encodeURIComponent(giftVoucherText || "birthday")}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-1.5 px-3 py-1 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[10px] font-bold transition-all"
            >
              Open Surprise Link ↗
            </a>
          )}
          {scratchRevealed && (
            <button
              type="button"
              onClick={() => {
                setGiftClaimed(true);
                triggerHaptic([15, 25, 15]);
              }}
              className={`mt-1.5 ml-1 px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                giftClaimed
                  ? "bg-emerald-500 text-white"
                  : "bg-pink-100 hover:bg-pink-200 text-[#be185d]"
              }`}
            >
              {giftClaimed ? "CLAIMED ✓" : "Claim Gift 🎟️"}
            </button>
          )}
        </div>

        {!scratchRevealed && (
          <canvas
            ref={scratchCanvasRef}
            width={290}
            height={72}
            onMouseDown={(e) => {
              isScratchingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onMouseMove={(e) => {
              if (isScratchingRef.current) scratchAt(e.clientX, e.clientY);
            }}
            onMouseUp={() => {
              isScratchingRef.current = false;
            }}
            onMouseLeave={() => {
              isScratchingRef.current = false;
            }}
            onTouchStart={(e) => {
              isScratchingRef.current = true;
              if (e.touches[0]) scratchAt(e.touches[0].clientX, e.touches[0].clientY);
            }}
            onTouchMove={(e) => {
              if (isScratchingRef.current && e.touches[0]) {
                scratchAt(e.touches[0].clientX, e.touches[0].clientY);
              }
            }}
            onTouchEnd={() => {
              isScratchingRef.current = false;
            }}
            className="scratch-surface absolute inset-0 w-full h-full cursor-crosshair touch-none"
          />
        )}
      </div>
      )}

      {/* Thank-You Hug, Keepsake Card & Replay Buttons */}
      <div className="flex flex-col items-center gap-2 w-full max-w-[290px] relative z-20">
        {cfg.s8WhatsappHug && (!showReplyBox ? (
          <button
            type="button"
            onClick={() => setShowReplyBox(true)}
            className="btn-pill-pink w-full py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Send a Thank-You Hug</span>
            <span>💖</span>
          </button>
        ) : (
          <div className="w-full bg-white/95 p-3 rounded-2xl border border-pink-200 shadow-sm space-y-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Write a sweet thank-you to ${senderName}...`}
              className="w-full px-3 py-1.5 rounded-xl border border-pink-200 text-xs text-[#38282e] focus:outline-none focus:border-[#e56b81]"
            />
            <button
              type="button"
              onClick={handleSendThankYou}
              className="w-full py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold cursor-pointer transition-all"
            >
              Send on WhatsApp 📲
            </button>
        </div>
        ))}

        <div className="flex items-center gap-1.5 w-full">
          {cfg.s8Keepsake && (
            <button
              type="button"
              onClick={() => handleSaveKeepsakeCard("classic")}
              className="btn-pill-cream flex-1 py-2 text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              title="Download Classic Keepsake PNG"
            >
              <span>Keepsake</span>
              <span>🖼️</span>
            </button>
          )}
          {cfg.s8Story && (
            <button
              type="button"
              onClick={() => handleSaveKeepsakeCard("story")}
              className="btn-pill-cream flex-1 py-2 text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              title="Download 9:16 Instagram Story PNG"
            >
              <span>Story</span>
              <span>📱</span>
            </button>
          )}
          {cfg.s8Newspaper && (
            <button
              type="button"
              onClick={() =>
                downloadNewspaperCover({
                  recipientName,
                  senderName,
                  birthdayDate,
                  polaroidPhotos,
                  selectedTeddyImg
                })
              }
              className="btn-pill-cream flex-1 py-2 text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              title="Download The Birthday Times Newspaper Cover"
            >
              <span>Times</span>
              <span>📰</span>
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              downloadBoardingPass({
                recipientName,
                senderName,
                birthdayDate,
                giftVoucherText
              })
            }
            className="btn-pill-cream flex-1 py-2 text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
            title="Download Golden Birthday Boarding Pass"
          >
            <span>Pass</span>
            <span>🎫</span>
          </button>
          <button
            onClick={onReplay}
            className="btn-pill-cream px-2.5 py-2 text-[11px] font-semibold inline-flex items-center justify-center cursor-pointer"
            title="Replay from Slide 1"
          >
            <span>↻</span>
          </button>
        </div>

        {/* Fortune Cookie (3-Tap Crack) & Time Capsule Row */}
        {(cfg.s8FortuneCookie || cfg.s8TimeCapsule) && (
          <div className="flex items-center gap-1.5 w-full">
            {cfg.s8FortuneCookie && (
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(3, cookieTaps + 1);
                  setCookieTaps(next);
                  triggerHaptic(next === 3 ? [20, 30, 20] : 12);
                }}
                className="flex-1 py-1.5 px-2.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[10.5px] font-bold text-amber-900 cursor-pointer transition-all"
              >
                {cookieTaps < 3 ? `🥠 Fortune (${3 - cookieTaps} taps)` : "🥠 Cracked! ✨"}
              </button>
            )}
            {cfg.s8TimeCapsule && (
              <button
                type="button"
                onClick={() => setIsCapsuleOpen(true)}
                className="flex-1 py-1.5 px-2.5 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-[10.5px] font-bold text-indigo-900 cursor-pointer transition-all"
              >
                🕰️ Time Capsule
              </button>
            )}
        </div>
        )}

        {cfg.s8FortuneCookie && cookieTaps >= 3 && (
          <div className="w-full p-2.5 rounded-2xl bg-amber-50/95 border border-amber-200 text-[11px] text-amber-900 shadow-xs">
            <p className="font-bold">✨ Lucky #{(recipientName.length * 7) % 99 || 11}</p>
            <p className="italic mt-0.5">{FORTUNES[recipientName.length % FORTUNES.length]}</p>
        </div>
        )}

        {/* Bonus Magic Launcher Strip */}
        {(cfg.s8Wheel || cfg.s8Jar || cfg.s8Vinyl || cfg.s8Doodle) && (
          <div className="flex items-center gap-1.5 w-full">
            {[
              cfg.s8Wheel && { id: "wheel", label: "🎡 Wheel" },
              cfg.s8Jar && { id: "jar", label: "🫙 Jar" },
              cfg.s8Vinyl && { id: "vinyl", label: "💿 Mix" },
              cfg.s8Doodle && { id: "doodle", label: "✍️ Doodle" }
            ]
              .filter(Boolean)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveExtra(item.id)}
                  className="flex-1 py-1.5 px-1.5 rounded-full bg-white/90 hover:bg-white border border-pink-200/80 text-[10px] font-bold text-[#5c454c] shadow-2xs cursor-pointer transition-all hover:scale-105"
                >
                  {item.label}
                </button>
              ))}
        </div>
        )}

        {cfg.s8Fireworks && (
          <p className="text-[10px] text-[#8c7279] mt-0.5">
            ✨ Tap anywhere on the screen to launch fireworks!
          </p>
        )}

        <a
          href="?admin=1"
          className="text-[10px] font-semibold text-[#e56b81] hover:underline mt-0.5"
        >
          🎁 Make a birthday surprise for someone else →
        </a>
      </div>

      <FinaleExtrasModal
        activeExtra={activeExtra}
        onClose={() => setActiveExtra(null)}
        recipientName={recipientName}
        senderName={senderName}
        wheelPrizes={cfg.wheelPrizes}
        jarNotes={cfg.jarNotes}
      />

      {/* Birthday Time Capsule Modal */}
      {isCapsuleOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsCapsuleOpen(false)}
        >
          <div
            className="bg-[#fffdf9] rounded-3xl p-5 max-w-xs w-full shadow-2xl border border-indigo-200 text-left space-y-3 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsCapsuleOpen(false)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-[#38282e] shadow-md border border-indigo-200 font-bold text-sm flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>
            <h3 className="font-serif-display text-lg font-bold text-[#38282e]">
              🕰️ Write to Future {recipientName}
            </h3>
            <p className="text-[11px] text-[#6d575e]">
              Seal a wish or prediction for your next birthday and download your Time Capsule receipt!
            </p>
            <textarea
              rows={3}
              value={capsuleNote}
              onChange={(e) => setCapsuleNote(e.target.value)}
              placeholder="Dear future me, by next birthday I hope..."
              className="w-full px-3 py-2 rounded-xl border border-indigo-200 text-xs text-[#38282e] focus:outline-none focus:border-indigo-400"
            />
            <button
              type="button"
              onClick={() => {
                downloadTimeCapsuleReceipt({ recipientName, futureNote: capsuleNote, birthdayDate });
                setIsCapsuleOpen(false);
              }}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer transition-all"
            >
              Seal &amp; Download Capsule 🔒
            </button>
        </div>
        </div>
      )}
    </section>
  );
}
