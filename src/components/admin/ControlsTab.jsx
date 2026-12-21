"use client";

import { useState } from "react";
import { DEFAULT_STUDIO_CONFIG, SLIDE_LIST } from "@/constants/birthdayConfig";

function ToggleRow({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-2 py-1 cursor-pointer select-none">
      <span className="text-[11px] font-medium text-slate-700">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`w-8 h-4.5 rounded-full transition-colors p-0.5 flex items-center cursor-pointer ${
          checked ? "bg-emerald-500 justify-end" : "bg-slate-300 justify-start"
        }`}
      >
        <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
      </button>
    </label>
  );
}

export default function ControlsTab({ studioConfig, setStudioConfig, accent }) {
  const [openSection, setOpenSection] = useState("slides");

  const updateKey = (key, value) => {
    setStudioConfig((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSlide = (slideId) => {
    setStudioConfig((prev) => {
      const enabledCount = Object.values(prev.enabledSlides).filter(Boolean).length;
      if (prev.enabledSlides[slideId] && enabledCount <= 1) return prev;
      return {
        ...prev,
        enabledSlides: {
          ...prev.enabledSlides,
          [slideId]: !prev.enabledSlides[slideId]
        }
      };
    });
  };

  const moveSlide = (index, dir) => {
    setStudioConfig((prev) => {
      const nextOrder = [...prev.slideOrder];
      const target = index + dir;
      if (target < 0 || target >= nextOrder.length) return prev;
      [nextOrder[index], nextOrder[target]] = [nextOrder[target], nextOrder[index]];
      return { ...prev, slideOrder: nextOrder };
    });
  };

  const applyFlowPreset = (preset) => {
    if (preset === "full") {
      setStudioConfig((prev) => ({
        ...prev,
        slideOrder: [1, 2, 3, 4, 5, 6, 7, 8],
        enabledSlides: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true }
      }));
    } else if (preset === "quick3") {
      setStudioConfig((prev) => ({
        ...prev,
        slideOrder: [1, 2, 3, 4, 5, 6, 7, 8],
        enabledSlides: { 1: true, 2: false, 3: false, 4: true, 5: false, 6: false, 7: false, 8: true }
      }));
    } else if (preset === "memories") {
      setStudioConfig((prev) => ({
        ...prev,
        slideOrder: [1, 2, 3, 4, 5, 6, 7, 8],
        enabledSlides: { 1: true, 2: false, 3: false, 4: false, 5: false, 6: true, 7: true, 8: true }
      }));
    }
  };

  const SLIDE_GROUPS = [
    {
      id: "s1",
      title: "💌 Slide 1 — Envelope",
      items: [
        ["s1Stamp", "Vintage Postage Stamp"],
        ["s1FromTag", "\"From: Sender\" Ribbon Tag"],
        ["s1WaxSeal", "Interactive Wax Seal"],
        ["s1ShakePeek", "Shake to Peek Button"],
        ["s1TimeGreeting", "Time-of-Day Greeting"]
      ]
    },
    {
      id: "s2",
      title: "🌙 Slide 2 — Dark Room",
      items: [
        ["s2Constellation", "Constellation Name Sky"],
        ["s2MoonSecret", "Sleeping Moon + Secret"],
        ["s2Bulb", "Hanging Edison Bulb"],
        ["s2SleepyTeddy", "Sleepy Teddy (Zzz)"]
      ]
    },
    {
      id: "s3",
      title: "🎈 Slide 3 — Party Room",
      items: [
        ["s3Balloons", "Pop Balloons Mini-Game"],
        ["s3SelfieBooth", "Party Selfie Booth"],
        ["s3GiftBox", "Interactive Gift Box"],
        ["s3FairyLights", "24 Fairy Lights Garland"],
        ["s3Bunny", "Bunny Popper Companion"]
      ]
    },
    {
      id: "s4",
      title: "🎂 Slide 4 — Cake Cutting",
      items: [
        ["s4MicBlow", "Mic Blow-Out Button"],
        ["s4KnifeSlice", "Cake Knife Slicing"]
      ]
    },
    {
      id: "s5",
      title: "✨ Slide 5 — Make a Wish",
      items: [
        ["s5Lantern", "Wish Sky Lantern Input"],
        ["s5Stars", "Rising Wish Stars"]
      ]
    },
    {
      id: "s6",
      title: "📸 Slide 6 — Memories",
      items: [
        ["s6Filters", "Photo Filter Selector"],
        ["s6Stickers", "Corner Stickers"],
        ["s6Upload", "Device Photo Upload"],
        ["s6Tilt3D", "3D Hover Tilt"]
      ]
    },
    {
      id: "s7",
      title: "📝 Slide 7 — Letter",
      items: [
        ["s7InkFlow", "Ink-Flow Progressive Reveal"],
        ["s7WaxSeal", "Wax Seal Badge"]
      ]
    },
    {
      id: "s8",
      title: "🎉 Slide 8 — Finale",
      items: [
        ["s8ScratchCard", "Golden Scratch Gift Card"],
        ["s8Fireworks", "Tap-to-Launch Fireworks"],
        ["s8WhatsappHug", "Thank-You WhatsApp Hug"],
        ["s8Keepsake", "Keepsake PNG Export"],
        ["s8Story", "Story 9:16 Export"],
        ["s8Newspaper", "Newspaper Times Export"],
        ["s8FortuneCookie", "Fortune Cookie (3-Tap)"],
        ["s8TimeCapsule", "Time Capsule Modal"],
        ["s8Wheel", "Spin the Wheel"],
        ["s8Jar", "Jar of Smiles"],
        ["s8Vinyl", "Vinyl Mixtape"],
        ["s8Doodle", "Doodle Pad"]
      ]
    }
  ];

  return (
    <div className="space-y-3">
      {/* Flow Presets & Reset */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Quick Slide Flow Presets
          </span>
          <button
            type="button"
            onClick={() => setStudioConfig(DEFAULT_STUDIO_CONFIG)}
            className="text-[10px] font-bold text-rose-500 hover:underline cursor-pointer"
          >
            Reset All ↺
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "full", label: "✨ Full 8-Slide" },
            { id: "quick3", label: "⚡ Quick 3-Slide" },
            { id: "memories", label: "📸 Letter & Photos" }
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyFlowPreset(p.id)}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-700 cursor-pointer transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Master Slide Manager (ON/OFF & Reorder) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2">
        <button
          type="button"
          onClick={() => setOpenSection(openSection === "slides" ? "" : "slides")}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            🧩 Slides ON/OFF &amp; Order
          </span>
          <span className="text-xs text-slate-400">{openSection === "slides" ? "▾" : "▸"}</span>
        </button>

        {openSection === "slides" && (
          <div className="space-y-1.5 pt-1">
            {studioConfig.slideOrder.map((slideId, idx) => {
              const info = SLIDE_LIST.find((s) => s.id === slideId);
              const enabled = Boolean(studioConfig.enabledSlides[slideId]);
              return (
                <div
                  key={slideId}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border text-[11px] ${
                    enabled ? "bg-slate-50/70 border-slate-200" : "bg-slate-100/60 border-slate-200/50 opacity-55"
                  }`}
                >
                  <span className="font-semibold text-slate-700 truncate">
                    {info?.icon} {info?.label}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, -1)}
                      disabled={idx === 0}
                      className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] disabled:opacity-30 cursor-pointer"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, 1)}
                      disabled={idx === studioConfig.slideOrder.length - 1}
                      className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] disabled:opacity-30 cursor-pointer"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSlide(slideId)}
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold cursor-pointer ${
                        enabled ? "bg-emerald-500 text-white" : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {enabled ? "ON" : "OFF"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Global Effects Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2">
        <button
          type="button"
          onClick={() => setOpenSection(openSection === "global" ? "" : "global")}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            ✨ Global Effects &amp; UI
          </span>
          <span className="text-xs text-slate-400">{openSection === "global" ? "▾" : "▸"}</span>
        </button>

        {openSection === "global" && (
          <div className="space-y-1.5 pt-1">
            <ToggleRow
              label="Cursor Sparkles Trail"
              checked={studioConfig.cursorSparkles}
              onChange={(v) => updateKey("cursorSparkles", v)}
            />
            <ToggleRow
              label="Top Progress Dots & Pill"
              checked={studioConfig.showProgressBar}
              onChange={(v) => updateKey("showProgressBar", v)}
            />
            <ToggleRow
              label="Ambient Soundscape Button"
              checked={studioConfig.showAmbientBtn}
              onChange={(v) => updateKey("showAmbientBtn", v)}
            />
            <ToggleRow
              label="Shake Phone for Confetti"
              checked={studioConfig.shakeConfetti}
              onChange={(v) => updateKey("shakeConfetti", v)}
            />
            <div className="pt-1">
              <span className="block text-[10px] font-semibold text-slate-500 mb-1">
                Confetti Intensity
              </span>
              <div className="flex gap-1">
                {["off", "gentle", "normal", "party"].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => updateKey("confettiIntensity", lvl)}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold capitalize border cursor-pointer ${
                      studioConfig.confettiIntensity === lvl
                        ? "text-white border-transparent"
                        : "bg-slate-50 border-slate-200 text-slate-600"
                    }`}
                    style={studioConfig.confettiIntensity === lvl ? { backgroundColor: accent } : undefined}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Per-Slide Component Toggles */}
      {SLIDE_GROUPS.map((grp) => (
        <div key={grp.id} className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs">
          <button
            type="button"
            onClick={() => setOpenSection(openSection === grp.id ? "" : grp.id)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <span className="text-[11px] font-bold text-slate-700">{grp.title}</span>
            <span className="text-xs text-slate-400">{openSection === grp.id ? "▾" : "▸"}</span>
          </button>
          {openSection === grp.id && (
            <div className="pt-2 mt-2 border-t border-slate-100 space-y-1">
              {grp.items.map(([key, label]) => (
                <ToggleRow
                  key={key}
                  label={label}
                  checked={Boolean(studioConfig[key])}
                  onChange={(v) => updateKey(key, v)}
                />
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Custom Content Editors (Balloons, Wheel Prizes, Jar Notes) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2">
        <button
          type="button"
          onClick={() => setOpenSection(openSection === "customContent" ? "" : "customContent")}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            ✏️ Custom Widget Text (Balloons, Wheel, Jar)
          </span>
          <span className="text-xs text-slate-400">{openSection === "customContent" ? "▾" : "▸"}</span>
        </button>

        {openSection === "customContent" && (
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">
                🎈 3 Balloon Compliments (comma-separated)
              </label>
              <input
                type="text"
                value={(studioConfig.balloonCompliments || []).join(", ")}
                onChange={(e) =>
                  updateKey(
                    "balloonCompliments",
                    e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                  )
                }
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-[11px] text-slate-700"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">
                🎡 6 Spin-Wheel Prizes (comma-separated)
              </label>
              <input
                type="text"
                value={(studioConfig.wheelPrizes || []).join(", ")}
                onChange={(e) =>
                  updateKey(
                    "wheelPrizes",
                    e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                  )
                }
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-[11px] text-slate-700"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">
                🫙 Jar of Smiles Notes (1 per line)
              </label>
              <textarea
                rows={4}
                value={(studioConfig.jarNotes || []).join("\n")}
                onChange={(e) =>
                  updateKey(
                    "jarNotes",
                    e.target.value.split("\n").map((s) => s.trim()).filter(Boolean)
                  )
                }
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 text-[11px] text-slate-700"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
