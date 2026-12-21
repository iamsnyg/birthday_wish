"use client";

import { useState } from "react";
import Image from "next/image";

const PHOTO_FILTERS = [
  { id: "none", label: "Natural", css: "none" },
  { id: "warm", label: "Warm Glow", css: "sepia(0.22) saturate(1.18) brightness(1.04)" },
  { id: "vintage", label: "Vintage", css: "sepia(0.45) contrast(1.06) brightness(0.96)" }
];

const CORNER_STICKERS = ["🎂", "💖", "⭐", "✨", "🥳", "🌸"];

export default function Screen6Memories({
  polaroidPhotos,
  selectedTeddyImg,
  selectedFinaleTeddyImg,
  zoomedPolaroid,
  studioConfig = {},
  canEditPhotos = false,
  onToggleZoom,
  onPolaroidUpload,
  onNext,
  isExiting
}) {
  const showFilters = studioConfig.s6Filters !== false;
  const showStickers = studioConfig.s6Stickers !== false;
  const allowUpload = Boolean(canEditPhotos) && studioConfig.s6Upload !== false;
  const enableTilt = studioConfig.s6Tilt3D !== false;
  const [activeFilter, setActiveFilter] = useState("none");
  const [tiltState, setTiltState] = useState({ idx: -1, rx: 0, ry: 0 });
  const defaultSrcs = [selectedTeddyImg, "/moon1.webp", "/cake1.webp", selectedFinaleTeddyImg];
  const currentFilterObj = PHOTO_FILTERS.find((f) => f.id === activeFilter) || PHOTO_FILTERS[0];

  const activeLightboxIdx = zoomedPolaroid ? zoomedPolaroid - 1 : -1;
  const activeLightboxItem = activeLightboxIdx >= 0 ? polaroidPhotos[activeLightboxIdx] : null;

  return (
    <section className={`screen-section active visible ${isExiting ? "exiting" : ""} flex-col items-center text-center w-full`}>
      <div className="w-16 sm:w-20 mb-2 animate-float-gentle">
        <Image
          src="/cemara1.webp"
          alt="Camera"
          width={80}
          height={70}
          className="w-full h-auto drop-shadow-sm select-none"
        />
      </div>

      <h2 className="font-serif-display text-[30px] sm:text-[34px] leading-[1.12] font-semibold text-[#38282e] mb-1.5">
        Some moments are<br />worth keeping forever.
      </h2>
      <p className="text-[11px] sm:text-xs text-[#7c676e] max-w-[270px] mb-3">
        Here&apos;s to all the laughs, chaos, late-night talks and little moments.
      </p>

      {/* Subtle Polaroid Filter Selector */}
      {showFilters && (
      <div className="flex items-center gap-1.5 mb-4 bg-white/85 px-2.5 py-1 rounded-full border border-pink-200/80 shadow-2xs">
        <span className="text-[10px] font-semibold text-[#7c676e] pr-1">🎞️ Filter:</span>
        {PHOTO_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setActiveFilter(f.id)}
            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer transition-all ${
              activeFilter === f.id
                ? "bg-[#e56b81] text-white shadow-2xs"
                : "text-[#5c454c] hover:bg-pink-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      )}

      <div className="relative grid grid-cols-2 gap-3.5 w-full max-w-[330px] mb-5 px-1">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none drop-shadow-md">
          <Image src="/heart1.webp" alt="Heart Sticker" width={38} height={38} className="select-none" />
        </div>

        <div className="absolute -left-2 bottom-7 z-20 pointer-events-none drop-shadow-md animate-float-gentle">
          <Image src="/yellow-star1.webp" alt="Star Sticker" width={36} height={36} className="select-none" />
        </div>

        {polaroidPhotos.map((item, idx) => {
          const cardId = idx + 1;
          const defaultSrc = defaultSrcs[idx % defaultSrcs.length];
          const isTilted = tiltState.idx === idx;
          return (
            <div
              key={cardId}
              className={`polaroid-card relative group ${item.rot}`}
              style={
                enableTilt && isTilted
                  ? {
                      transform: `perspective(600px) rotateX(${tiltState.rx}deg) rotateY(${tiltState.ry}deg) scale(1.04)`,
                      transition: "transform 0.12s ease-out"
                    }
                  : undefined
              }
              onMouseMove={(e) => {
                if (!enableTilt) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width - 0.5;
                const py = (e.clientY - rect.top) / rect.height - 0.5;
                setTiltState({ idx, rx: (-py * 12).toFixed(1), ry: (px * 12).toFixed(1) });
              }}
              onMouseLeave={() => setTiltState({ idx: -1, rx: 0, ry: 0 })}
              onClick={() => onToggleZoom(cardId)}
            >
              {showStickers && (
                <span className="absolute -top-2 -left-1.5 z-30 text-sm drop-shadow-xs pointer-events-none select-none">
                  {CORNER_STICKERS[idx % CORNER_STICKERS.length]}
                </span>
              )}
              {allowUpload && (
              <label
                onClick={(e) => e.stopPropagation()}
                title="Upload photo from your device"
                className="absolute top-1.5 right-1.5 z-30 w-6 h-6 rounded-full bg-white/90 hover:bg-white border border-pink-200 shadow-xs flex items-center justify-center text-[11px] cursor-pointer opacity-85 group-hover:opacity-100 hover:scale-110 transition-all"
              >
                <span>📷</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => onPolaroidUpload(idx, e)}
                  className="hidden"
                />
              </label>
              )}

              <div
                className="w-full aspect-square rounded overflow-hidden mb-1.5 flex items-center justify-center"
                style={{
                  backgroundColor: item.bg,
                  padding: item.customSrc ? "0px" : "8px",
                  filter: currentFilterObj.css
                }}
              >
                {item.customSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.customSrc}
                    alt={item.caption}
                    className={`w-full h-full object-cover select-none ${
                      item.cropPos === "top"
                        ? "object-top"
                        : item.cropPos === "bottom"
                        ? "object-bottom"
                        : "object-center"
                    }`}
                  />
                ) : (
                  <Image
                    src={defaultSrc}
                    alt={item.caption}
                    width={120}
                    height={120}
                    className="w-4/5 h-auto object-contain select-none"
                  />
                )}
              </div>
              <p className="font-handwriting text-base text-[#4f3b41] truncate px-1">{item.caption}</p>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-[#8c7279] mb-4">
        💡 Tap any Polaroid for fullscreen · Tap <span className="font-semibold">📷</span> to upload your own photo
      </p>

      <button onClick={onNext} className="btn-pill-pink px-7 py-3.5 text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer">
        <span>Read your letter</span>
        <span>💌</span>
      </button>

      {/* Fullscreen Lightbox Modal */}
      {activeLightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => onToggleZoom(null)}
        >
          <div
            className="relative bg-white rounded-2xl p-4 pb-6 max-w-xs w-full shadow-2xl border border-pink-100 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onToggleZoom(null)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-[#38282e] shadow-md border border-pink-200 font-bold text-sm flex items-center justify-center cursor-pointer hover:bg-pink-50"
            >
              ✕
            </button>

            <div
              className="w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center mb-3"
              style={{
                backgroundColor: activeLightboxItem.bg,
                padding: activeLightboxItem.customSrc ? "0px" : "16px",
                filter: currentFilterObj.css
              }}
            >
              {activeLightboxItem.customSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeLightboxItem.customSrc}
                  alt={activeLightboxItem.caption}
                  className={`w-full h-full object-cover select-none ${
                    activeLightboxItem.cropPos === "top"
                      ? "object-top"
                      : activeLightboxItem.cropPos === "bottom"
                      ? "object-bottom"
                      : "object-center"
                  }`}
                />
              ) : (
                <Image
                  src={defaultSrcs[activeLightboxIdx % defaultSrcs.length]}
                  alt={activeLightboxItem.caption}
                  width={240}
                  height={240}
                  className="w-4/5 h-auto object-contain select-none"
                />
              )}
            </div>

            <p className="font-handwriting text-2xl text-[#38282e] text-center mb-3">
              {activeLightboxItem.caption}
            </p>

            <div className="flex items-center justify-between px-2">
              <button
                type="button"
                onClick={() => onToggleZoom(((activeLightboxIdx - 1 + polaroidPhotos.length) % polaroidPhotos.length) + 1)}
                className="px-3 py-1 rounded-full bg-pink-50 hover:bg-pink-100 text-[#d9526b] text-xs font-semibold cursor-pointer"
              >
                ← Prev
              </button>
              <span className="text-[11px] text-[#7c676e] font-medium">
                {activeLightboxIdx + 1} / {polaroidPhotos.length}
              </span>
              <button
                type="button"
                onClick={() => onToggleZoom(((activeLightboxIdx + 1) % polaroidPhotos.length) + 1)}
                className="px-3 py-1 rounded-full bg-pink-50 hover:bg-pink-100 text-[#d9526b] text-xs font-semibold cursor-pointer"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
