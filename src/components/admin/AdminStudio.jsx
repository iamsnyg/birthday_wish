"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  MELODIES,
  THEMES,
  IMAGE_OPTIONS,
  OCCASION_PRESETS,
  CAKE_FLAVORS,
  FONT_MOODS,
  STUDIO_FONT_COLORS,
  INVITE_MESSAGE_TEMPLATES
} from "@/constants/birthdayConfig";
import {
  QR_PATTERNS,
  QR_COLOR_STYLES,
  QR_EMBLEMS,
  renderDesignerQrToCanvas,
  downloadDesignerQrCard
} from "@/utils/qrDesigner";
import ControlsTab from "@/components/admin/ControlsTab";
import { clearCustomAudioTrack } from "@/utils/audioStore";

const SLIDES = [
  { id: 1, label: "Envelope", icon: "💌" },
  { id: 2, label: "Dark Room", icon: "🌙" },
  { id: 3, label: "Party", icon: "🎈" },
  { id: 4, label: "Cake", icon: "🎂" },
  { id: 5, label: "Wish", icon: "✨" },
  { id: 6, label: "Memories", icon: "📸" },
  { id: 7, label: "Letter", icon: "📝" },
  { id: 8, label: "Finale", icon: "🎉" }
];

const NAV_TABS = [
  { id: "details", label: "Details", icon: "📝" },
  { id: "controls", label: "Controls", icon: "🧩" },
  { id: "music", label: "Audio", icon: "🎵" },
  { id: "theme", label: "Theme", icon: "🎨" },
  { id: "media", label: "Media", icon: "🧸" },
  { id: "share", label: "Share", icon: "💖" }
];

export default function AdminStudio({
  isOpen,
  onClose,
  currentStep,
  onGoToStep,
  activeTab,
  setActiveTab,
  inputRecipient,
  setInputRecipient,
  inputSender,
  setInputSender,
  inputDate,
  setInputDate,
  inputLetter,
  setInputLetter,
  inputGiftVoucher,
  setInputGiftVoucher,
  giftType = "voucher",
  setGiftType,
  hasLocalBlobMedia = false,
  inputCountdown,
  setInputCountdown,
  inputAdminPin,
  setInputAdminPin,
  onResetDraft,
  voiceNoteUrl,
  setVoiceNoteUrl,
  handleAudioUpload,
  customAudioUrl,
  sharedAudioUrl = "",
  audioUploadStatus = "",
  setAudioUploadStatus,
  customAudioName,
  setCustomAudioUrl,
  setSharedAudioUrl,
  setCustomAudioName,
  isAudioPreviewing,
  setIsAudioPreviewing,
  setIsPlayingMusic,
  handleToggleAudioPreview,
  audioDuration,
  setAudioDuration,
  trimStart,
  setTrimStart,
  trimWindow,
  setTrimWindow,
  inviteTone = "cozy",
  setInviteTone,
  customInviteMsg = "",
  setCustomInviteMsg,
  formattedInviteMsg = "",
  customAudioRef,
  selectedMelody,
  setSelectedMelody,
  currentTheme,
  setCurrentTheme,
  polaroidPhotos,
  selectedTeddyImg,
  setSelectedTeddyImg,
  selectedFinaleTeddyImg,
  setSelectedFinaleTeddyImg,
  handlePolaroidUpload,
  handlePolaroidCaption,
  handlePolaroidCrop,
  handleMovePolaroid,
  resetPolaroidPhoto,
  onAddPolaroid,
  onRemovePolaroid,
  cakeFlavor,
  setCakeFlavor,
  inputCakeTopper,
  setInputCakeTopper,
  fontMood,
  setFontMood,
  studioFontColor = "plum",
  setStudioFontColor,
  skipMemoriesSlide,
  setSkipMemoriesSlide,
  customShareHost,
  setCustomShareHost,
  profiles = [],
  activeProfileId,
  onSaveProfile,
  onSwitchProfile,
  onDeleteProfile,
  onExportProjectJson,
  onImportProjectJson,
  onEnterGuestPreview,
  shareableLink,
  handleCopyLink,
  copiedLink,
  handleShareWhatsApp,
  recipientName,
  onApplyChanges,
  studioConfig,
  setStudioConfig
}) {
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [charTab, setCharTab] = useState("screen3");
  const [qrPattern, setQrPattern] = useState("dots");
  const [qrColorStyle, setQrColorStyle] = useState("berry");
  const [qrEmblem, setQrEmblem] = useState("🎂");
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [qrCopiedHint, setQrCopiedHint] = useState(false);
  const [customDurMode, setCustomDurMode] = useState(false);
  const [profileNameInput, setProfileNameInput] = useState("");
  const [letterUndoStack, setLetterUndoStack] = useState([]);
  const [letterRedoStack, setLetterRedoStack] = useState([]);
  const qrCanvasRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const voiceChunksRef = useRef([]);

  const handleLetterChangeWithHistory = (nextVal) => {
    setLetterUndoStack((prev) => [...prev.slice(-19), inputLetter]);
    setLetterRedoStack([]);
    setInputLetter(nextVal);
  };

  const handleUndoLetter = () => {
    if (letterUndoStack.length === 0) return;
    const previous = letterUndoStack[letterUndoStack.length - 1];
    setLetterUndoStack((prev) => prev.slice(0, -1));
    setLetterRedoStack((prev) => [...prev, inputLetter]);
    setInputLetter(previous);
  };

  const handleRedoLetter = () => {
    if (letterRedoStack.length === 0) return;
    const next = letterRedoStack[letterRedoStack.length - 1];
    setLetterRedoStack((prev) => prev.slice(0, -1));
    setLetterUndoStack((prev) => [...prev, inputLetter]);
    setInputLetter(next);
  };

  const handleApplyPreset = (preset) => {
    setCurrentTheme(preset.theme);
    setSelectedMelody(preset.melody);
    setInputGiftVoucher(preset.voucher);
    handleLetterChangeWithHistory(preset.letter.join("\n\n"));
  };

  const activeThemeObj = THEMES.find((t) => t.id === currentTheme) || THEMES[0];
  const accent = activeThemeObj.primary || "#e56b81";

  useEffect(() => {
    if (!isOpen || activeTab !== "share" || !qrCanvasRef.current || !shareableLink) return;
    renderDesignerQrToCanvas(qrCanvasRef.current, shareableLink, {
      size: 480,
      pattern: qrPattern,
      colorStyle: qrColorStyle,
      emblem: qrEmblem
    });
  }, [isOpen, activeTab, shareableLink, qrPattern, qrColorStyle, qrEmblem]);

  const handleToggleVoiceRecord = async () => {
    if (isRecordingVoice && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecordingVoice(false);
      return;
    }
    setVoiceError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      voiceChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) voiceChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(voiceChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setVoiceNoteUrl(url);
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingVoice(true);
    } catch {
      setVoiceError("Mic permission needed to record voice message.");
      setIsRecordingVoice(false);
    }
  };

  const handleDownloadDesignerQrCard = () => {
    downloadDesignerQrCard({
      text: shareableLink,
      recipientName,
      senderName: inputSender || "Riya",
      birthdayDate: inputDate || "28 September",
      accentColor: accent,
      tintBg: activeThemeObj.bg || "#fce7f3",
      pattern: qrPattern,
      colorStyle: qrColorStyle,
      emblem: qrEmblem
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-start bg-black/50 md:bg-transparent md:pointer-events-none transition-opacity duration-300">
      <div
        className="w-full md:max-w-[530px] bg-[#f8f7fb] h-full md:h-[calc(100dvh-1.5rem)] md:my-3 md:ml-3 md:rounded-3xl shadow-[0_24px_64px_rgba(24,16,28,0.28)] flex flex-col overflow-hidden border border-white/60 pointer-events-auto animate-in slide-in-from-left duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP DARK STUDIO HEADER */}
        <div className="bg-gradient-to-r from-[#1f1624] via-[#2b1d30] to-[#231928] text-white px-5 py-3.5 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-2xl flex items-center justify-center text-base shadow-inner border border-white/15"
                style={{ backgroundColor: accent }}
              >
                ✨
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif-display text-lg font-bold tracking-tight text-white">
                    Craft Studio
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-white/10 text-pink-200 border border-white/10">
                    Slide {currentStep}/8
                  </span>
                </div>
                <p className="text-[11px] text-white/65">
                  Personalize story, audio, theme &amp; scannable QR
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onEnterGuestPreview}
                title="Simulate recipient experience from Slide 1"
                className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/90 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all border border-white/10"
              >
                <span>👁️</span>
                <span className="hidden xs:inline">Guest View</span>
              </button>
              <button
                onClick={onClose}
                aria-label="Close Studio"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/85 flex items-center justify-center text-sm font-bold cursor-pointer transition-all"
              >
                ✕
              </button>
            </div>
          </div>

          {/* COMPACT 1-ROW SLIDE JUMP STRIP */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {SLIDES.map((slide) => {
              const active = currentStep === slide.id;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => onGoToStep(slide.id)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 shrink-0 transition-all cursor-pointer border ${
                    active
                      ? "text-white border-white/30 shadow-sm scale-[1.03]"
                      : "bg-white/8 text-white/75 border-white/10 hover:bg-white/15 hover:text-white"
                  }`}
                  style={active ? { backgroundColor: accent } : undefined}
                >
                  <span>{slide.icon}</span>
                  <span>{slide.id}. {slide.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* MOBILE TOP TAB PILLS */}
        <div className="flex sm:hidden items-center gap-1.5 px-3 py-2 bg-white border-b border-slate-200/80 overflow-x-auto shrink-0">
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-all ${
                  active
                    ? "text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
                style={active ? { backgroundColor: accent } : undefined}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* STUDIO BODY: LEFT VERTICAL RAIL (sm+) + SCROLLABLE WORKSPACE */}
        <div className="flex-1 flex min-h-0">
          {/* LEFT VERTICAL ICON RAIL */}
          <aside className="hidden sm:flex flex-col w-[76px] bg-white border-r border-slate-200/80 py-3 px-2 gap-1.5 shrink-0">
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full py-2.5 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    active
                      ? "text-white shadow-md scale-[1.02]"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  }`}
                  style={active ? { backgroundColor: accent } : undefined}
                >
                  <span className="text-base leading-none">{tab.icon}</span>
                  <span className="text-[10px] font-bold tracking-tight">{tab.label}</span>
                </button>
              );
            })}
          </aside>

          {/* MAIN WORKSPACE */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs soft-scroll">
            {/* TAB 1: DETAILS */}
            {activeTab === "details" && (
              <div className="space-y-3">
                {/* Quick Occasion Presets */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-2xs space-y-2">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    ⚡ Quick Occasion Presets
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {OCCASION_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset)}
                        className="px-2.5 py-1 rounded-xl bg-slate-50 hover:bg-slate-900 hover:text-white text-slate-700 border border-slate-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                      >
                        <span>{preset.icon}</span>
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Names & Date Card */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      People &amp; Occasion
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      Auto-saved ✓
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                        🎂 Birthday Person
                      </label>
                      <input
                        type="text"
                        value={inputRecipient}
                        onChange={(e) => setInputRecipient(e.target.value)}
                        placeholder="e.g. Aarav"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-slate-400 font-medium text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                        💌 Sender Name
                      </label>
                      <input
                        type="text"
                        value={inputSender}
                        onChange={(e) => setInputSender(e.target.value)}
                        placeholder="e.g. Riya"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-slate-400 font-medium text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                        🗓️ Birthday Date
                      </label>
                      <input
                        type="text"
                        value={inputDate}
                        onChange={(e) => setInputDate(e.target.value)}
                        placeholder="e.g. 28 September"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-slate-400 font-medium text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                        ⏳ Unlock Countdown
                      </label>
                      <input
                        type="datetime-local"
                        value={inputCountdown}
                        onChange={(e) => setInputCountdown(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-slate-400 font-medium text-slate-800 text-[11px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Personal Letter & Voice Note Card */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Letter &amp; Voice (Slide 7)
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-400 font-medium mr-1">
                        {inputLetter.trim() ? inputLetter.trim().split(/\s+/).length : 0}w
                      </span>
                      <button
                        type="button"
                        disabled={letterUndoStack.length === 0}
                        onClick={handleUndoLetter}
                        title="Undo letter edit"
                        className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer disabled:opacity-35"
                      >
                        ↺
                      </button>
                      <button
                        type="button"
                        disabled={letterRedoStack.length === 0}
                        onClick={handleRedoLetter}
                        title="Redo letter edit"
                        className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer disabled:opacity-35"
                      >
                        ↻
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={5}
                    value={inputLetter}
                    onChange={(e) => handleLetterChangeWithHistory(e.target.value)}
                    placeholder="Write your heartfelt birthday letter..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-slate-400 text-xs leading-relaxed text-slate-800"
                  />

                  <div className="flex flex-wrap gap-1">
                    {[
                      { label: "+ 💖", insert: " 💖" },
                      { label: "+ 🎂", insert: " 🎂" },
                      { label: "+ ✨", insert: " ✨" },
                      { label: "+ Warm Wish", insert: "\n\nWishing you endless joy and laughter today and always!" }
                    ].map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => handleLetterChangeWithHistory(`${inputLetter}${chip.insert}`)}
                        className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-semibold cursor-pointer transition-all"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-700 text-[11px]">
                        🎙️ Voice Greeting
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleToggleVoiceRecord}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                            isRecordingVoice
                              ? "bg-rose-600 text-white animate-pulse"
                              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {isRecordingVoice
                            ? "⏹ Stop"
                            : voiceNoteUrl
                              ? "Re-record"
                              : "🎙️ Record"}
                        </button>
                        {voiceNoteUrl && (
                          <button
                            type="button"
                            onClick={() => setVoiceNoteUrl(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-rose-200 text-[11px] text-rose-600 font-semibold cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>
                    {voiceNoteUrl && <audio controls src={voiceNoteUrl} className="w-full h-8" />}
                    {voiceError && <p className="text-[10px] text-rose-500">{voiceError}</p>}
                  </div>
                </div>

                {/* Scratch Voucher & Security Card */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-3">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Gift &amp; Studio Security
                  </span>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label className="block font-semibold text-slate-700 text-[11px]">
                        🎁 Slide 8 Gift Reveal
                      </label>
                      <div className="flex gap-1">
                        {[
                          { id: "voucher", label: "🎁 Voucher" },
                          { id: "code", label: "🎟️ Code" },
                          { id: "playlist", label: "🎵 Link" }
                        ].map((gt) => (
                          <button
                            key={gt.id}
                            type="button"
                            onClick={() => setGiftType?.(gt.id)}
                            className={`px-2 py-0.5 rounded-full text-[9px] font-bold border transition-all cursor-pointer ${
                              giftType === gt.id
                                ? "bg-amber-100 border-amber-400 text-amber-900"
                                : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100"
                            }`}
                          >
                            {gt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      type="text"
                      value={inputGiftVoucher}
                      onChange={(e) => setInputGiftVoucher(e.target.value)}
                      placeholder={
                        giftType === "code"
                          ? "e.g. AMZN-BDAY-2026"
                          : giftType === "playlist"
                          ? "e.g. https://open.spotify.com/playlist/..."
                          : "e.g. 1 Free Coffee Date & Movie Night ☕🎬"
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-slate-400 font-medium text-slate-800"
                    />
                  </div>

                  <div className="flex items-end justify-between gap-2.5 pt-1 border-t border-slate-100">
                    <div className="flex-1">
                      <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                        🔒 4-Digit Admin PIN (Optional)
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        value={inputAdminPin}
                        onChange={(e) => setInputAdminPin(e.target.value.replace(/\D/g, ""))}
                        placeholder="e.g. 1234"
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-slate-400 text-xs font-mono tracking-widest text-slate-800"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={onResetDraft}
                      className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-bold cursor-pointer shrink-0 transition-all"
                      title="Reset saved localStorage draft to defaults"
                    >
                      Reset Draft ↺
                    </button>
                  </div>
                </div>

                {/* Saved Wish Profiles + JSON Backup Card */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Saved Profiles &amp; Backup
                  </span>

                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={profileNameInput}
                      onChange={(e) => setProfileNameInput(e.target.value)}
                      placeholder="Profile name (e.g. Mom Bday)"
                      className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 text-[11px] text-slate-800 focus:outline-none focus:border-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onSaveProfile(profileNameInput);
                        setProfileNameInput("");
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer shrink-0"
                    >
                      + Save
                    </button>
                  </div>

                  {profiles.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {profiles.map((prof) => (
                        <div
                          key={prof.id}
                          className={`flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-xl border text-[10px] font-bold ${
                            activeProfileId === prof.id
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-slate-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSwitchProfile(prof.id)}
                            className="cursor-pointer"
                          >
                            {prof.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProfile(prof.id)}
                            className="w-4 h-4 rounded-full hover:bg-rose-500 hover:text-white flex items-center justify-center cursor-pointer opacity-70 hover:opacity-100"
                            title="Delete profile"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={onExportProjectJson}
                      className="flex-1 py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer transition-all"
                    >
                      ⬇ Export .json
                    </button>
                    <label className="flex-1 py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold text-center cursor-pointer transition-all">
                      <span>⬆ Import .json</span>
                      <input
                        type="file"
                        accept=".json,application/json"
                        onChange={onImportProjectJson}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: AUDIO STUDIO */}
            {activeTab === "controls" && studioConfig && setStudioConfig && (
              <ControlsTab
                studioConfig={studioConfig}
                setStudioConfig={setStudioConfig}
                accent={accent}
              />
            )}

            {activeTab === "music" && (
              <div className="space-y-3">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Custom Audio Upload
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Phone ya computer se apna favorite birthday song select karein aur 30s / 60s / 1m 30s / 2m / Custom clip trim karein.
                  </p>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioUpload}
                    className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-900 file:text-white hover:file:bg-slate-800 cursor-pointer"
                  />
                </div>

                {customAudioUrl ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-slate-800 truncate">{customAudioName}</p>
                        <p className="text-[10px] font-semibold" style={{ color: accent }}>
                          {Math.min(audioDuration, trimWindow)}s clip selected • Total: {Math.floor(audioDuration / 60)}:{String(audioDuration % 60).padStart(2, "0")}
                        </p>
                        {audioUploadStatus === "uploading" && (
                          <p className="text-[9.5px] font-semibold text-amber-600">
                            ⏳ Uploading to cloud...
                          </p>
                        )}
                        {audioUploadStatus === "cloudinary" && (
                          <p className="text-[9.5px] font-semibold text-emerald-600">
                            ☁️ Synced to Cloudinary — works on shared links!
                          </p>
                        )}
                        {audioUploadStatus === "local" && (
                          <p className="text-[9.5px] font-semibold text-sky-600">
                            💾 Saved on local server
                          </p>
                        )}
                        {audioUploadStatus.startsWith("error:") && (
                          <p className="text-[9.5px] font-semibold text-rose-600">
                            ⚠️ {audioUploadStatus.slice(6)}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={handleToggleAudioPreview}
                        className="px-3.5 py-1.5 rounded-xl text-white text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer shrink-0"
                        style={{ backgroundColor: accent }}
                      >
                        <span>{isAudioPreviewing ? "⏸ Pause" : "▶ Preview"}</span>
                      </button>
                    </div>

                    {/* Duration Preset Pills: 30s, 60s, 1m30s, 2m, Full, Custom */}
                    <div className="space-y-1.5">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Clip Duration
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {[
                          { label: "30s", sec: 30 },
                          { label: "60s", sec: 60 },
                          { label: "1m 30s", sec: 90 },
                          { label: "2m", sec: 120 },
                          { label: "Full", sec: Math.max(5, audioDuration) }
                        ].map((preset) => {
                          const targetSec = Math.min(preset.sec, Math.max(5, audioDuration));
                          const isActive = !customDurMode && trimWindow === targetSec;
                          return (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => {
                                setCustomDurMode(false);
                                setTrimWindow?.(targetSec);
                                if (trimStart + targetSec > audioDuration) {
                                  setTrimStart(Math.max(0, audioDuration - targetSec));
                                }
                              }}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                                isActive
                                  ? "text-white border-transparent shadow-2xs"
                                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                              }`}
                              style={isActive ? { backgroundColor: accent } : undefined}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setCustomDurMode((v) => !v)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                            customDurMode
                              ? "text-white border-transparent shadow-2xs"
                              : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                          style={customDurMode ? { backgroundColor: accent } : undefined}
                        >
                          ✏️ Custom
                        </button>
                      </div>

                      {customDurMode && (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="range"
                            min={5}
                            max={Math.max(5, audioDuration)}
                            step={1}
                            value={Math.min(trimWindow, Math.max(5, audioDuration))}
                            onChange={(e) => {
                              const nextSec = Number(e.target.value);
                              setTrimWindow?.(nextSec);
                              if (trimStart + nextSec > audioDuration) {
                                setTrimStart(Math.max(0, audioDuration - nextSec));
                              }
                            }}
                            className="flex-1 cursor-pointer"
                          />
                          <input
                            type="number"
                            min={5}
                            max={Math.max(5, audioDuration)}
                            value={Math.min(trimWindow, Math.max(5, audioDuration))}
                            onChange={(e) => {
                              const val = Math.max(5, Math.min(Math.max(5, audioDuration), Number(e.target.value) || 5));
                              setTrimWindow?.(val);
                              if (trimStart + val > audioDuration) {
                                setTrimStart(Math.max(0, audioDuration - val));
                              }
                            }}
                            className="w-14 px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-mono text-center text-slate-700"
                          />
                          <span className="text-[10px] font-semibold text-slate-500">sec</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-[2px] h-9 px-2.5 bg-slate-100 rounded-xl overflow-hidden py-1.5">
                      {[16, 24, 12, 28, 20, 32, 18, 26, 14, 30, 22, 28, 16, 24, 20, 32, 18, 28, 14, 26, 20, 30, 16, 24].map((h, i) => {
                        const inWindow =
                          i >= Math.floor((trimStart / audioDuration) * 24) &&
                          i <= Math.floor(((trimStart + trimWindow) / audioDuration) * 24);
                        return (
                          <span
                            key={i}
                            className="flex-1 rounded-full transition-all"
                            style={{
                              height: `${h}px`,
                              backgroundColor: inWindow ? accent : "rgba(148,163,184,0.35)"
                            }}
                          />
                        );
                      })}
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                        <span>Start: {Math.floor(trimStart / 60)}:{String(Math.floor(trimStart % 60)).padStart(2, "0")}</span>
                        <span>
                          Clip: {Math.floor(trimStart / 60)}:{String(Math.floor(trimStart % 60)).padStart(2, "0")} -{" "}
                          {Math.floor(Math.min(audioDuration, trimStart + trimWindow) / 60)}:
                          {String(Math.floor(Math.min(audioDuration, trimStart + trimWindow) % 60)).padStart(2, "0")}
                        </span>
                        <span>End: {Math.floor(audioDuration / 60)}:{String(Math.floor(audioDuration % 60)).padStart(2, "0")}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={Math.max(0, audioDuration - trimWindow)}
                        step="1"
                        disabled={audioDuration <= trimWindow}
                        value={Math.min(trimStart, Math.max(0, audioDuration - trimWindow))}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setTrimStart(val);
                          if (customAudioRef.current) {
                            customAudioRef.current.currentTime = val;
                          }
                        }}
                        className="audio-track-slider cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      />
                      {audioDuration <= trimWindow && (
                        <p className="text-[9.5px] text-slate-400 mt-1">
                          Start slide karne ke liye chhoti duration (e.g. 30s ya Custom) select karein.
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        if (sharedAudioUrl) {
                          const m = String(sharedAudioUrl).match(/[?&]id=([^&]+)/);
                          if (m?.[1]) {
                            fetch(`/api/media?id=${encodeURIComponent(m[1])}&type=audio`, {
                              method: "DELETE"
                            }).catch(() => {});
                          }
                        }
                        if (customAudioUrl && customAudioUrl.startsWith("blob:")) {
                          URL.revokeObjectURL(customAudioUrl);
                        }
                        clearCustomAudioTrack();
                        setCustomAudioUrl(null);
                        setSharedAudioUrl?.("");
                        setAudioUploadStatus?.("");
                        setCustomAudioName("");
                        setAudioDuration?.(30);
                        setTrimStart(0);
                        setTrimWindow?.(30);
                        setIsAudioPreviewing(false);
                        setIsPlayingMusic(false);
                      }}
                      className="text-[11px] text-rose-500 hover:underline block text-center w-full pt-1 cursor-pointer font-semibold"
                    >
                      Reset to built-in Music Box
                    </button>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Built-in Music Box Melodies
                    </span>
                    <div className="space-y-1.5">
                      {Object.keys(MELODIES).map((k) => {
                        const selected = selectedMelody === k;
                        return (
                          <div
                            key={k}
                            onClick={() => setSelectedMelody(k)}
                            className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                              selected
                                ? "bg-slate-900 text-white border-slate-900 font-bold shadow-xs"
                                : "border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            <span className="text-xs">{MELODIES[k].name}</span>
                            {selected && <span className="text-[11px] text-pink-300">Active ♪</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: THEME, FONT, CAKE & SLIDE CONTROLS */}
            {activeTab === "theme" && (
              <div className="space-y-3">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-3">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Color &amp; Mood Palette
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {THEMES.map((th) => {
                      const active = currentTheme === th.id;
                      return (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => setCurrentTheme(th.id)}
                          className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex flex-col gap-2 ${
                            active
                              ? "border-slate-900 bg-slate-900 text-white shadow-md scale-[1.01]"
                              : "border-slate-200 bg-slate-50/60 text-slate-800 hover:bg-slate-100"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-5 h-5 rounded-full border border-white/60 shadow-xs"
                                style={{ backgroundColor: th.primary }}
                              />
                              <span
                                className="w-5 h-5 rounded-full border border-black/10 shadow-xs -ml-2.5"
                                style={{ backgroundColor: th.bg || "#fdf2f8" }}
                              />
                            </div>
                            {active && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-white">
                                Active ✓
                              </span>
                            )}
                          </div>
                          <span className="font-bold text-xs leading-tight">{th.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Typography Mood & Font Color Picker */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-3">
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      ✍️ Wish Font Family
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {FONT_MOODS.map((fm) => (
                        <button
                          key={fm.id}
                          type="button"
                          onClick={() => setFontMood(fm.id)}
                          className={`p-2.5 rounded-xl border text-center cursor-pointer transition-all ${
                            fontMood === fm.id
                              ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          <div
                            className="text-lg font-bold leading-tight"
                            style={{ fontFamily: fm.fontFamily }}
                          >
                            {fm.sample}
                          </div>
                          <div className="text-[10px] font-semibold mt-0.5 truncate">{fm.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      🎨 Wish Font Color
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {STUDIO_FONT_COLORS.map((fc) => {
                        const active = studioFontColor === fc.id;
                        return (
                          <button
                            key={fc.id}
                            type="button"
                            onClick={() => setStudioFontColor?.(fc.id)}
                            className={`px-2 py-1.5 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                              active
                                ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                                : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/60 shrink-0"
                              style={{ backgroundColor: fc.ink }}
                            />
                            <span
                              className="truncate"
                              style={!active ? { color: fc.ink } : undefined}
                            >
                              {fc.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Cake Studio (Slide 4) */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    🎂 Cake Studio (Slide 4)
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {CAKE_FLAVORS.map((flav) => (
                      <button
                        key={flav.id}
                        type="button"
                        onClick={() => setCakeFlavor(flav.id)}
                        className={`p-2 rounded-xl border text-center cursor-pointer transition-all ${
                          cakeFlavor === flav.id
                            ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <div className="text-base">{flav.icon}</div>
                        <div className="text-[10px] font-bold mt-0.5 leading-tight">{flav.label}</div>
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 text-[11px] mb-1">
                      Cake Topper Text (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={28}
                      value={inputCakeTopper}
                      onChange={(e) => setInputCakeTopper(e.target.value)}
                      placeholder="e.g. Happy 21st! / Sweet 18"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-800 focus:outline-none focus:border-slate-400"
                    />
                  </div>
                </div>

                {/* Slide Visibility Toggle */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs flex items-center justify-between gap-3">
                  <div>
                    <span className="block font-bold text-slate-800 text-xs">
                      📸 Skip Slide 6 (Memories)
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Turn ON if you don&apos;t want to show Polaroid gallery
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSkipMemoriesSlide((v) => !v)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-all cursor-pointer shrink-0 ${
                      skipMemoriesSlide ? "bg-slate-900" : "bg-slate-200"
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        skipMemoriesSlide ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {/* TAB 4: MEDIA (POLAROIDS & TEDDY) */}
            {activeTab === "media" && (
              <div className="space-y-3">
                {/* Polaroids */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Polaroid Memories ({polaroidPhotos.length}/6)
                      </span>
                      <p className="text-[11px] text-slate-500">
                        Upload, crop focus &amp; reorder memories
                      </p>
                    </div>
                    {polaroidPhotos.length < 6 && (
                      <button
                        type="button"
                        onClick={onAddPolaroid}
                        className="px-3 py-1 rounded-xl text-white text-[11px] font-bold cursor-pointer shrink-0 shadow-xs"
                        style={{ backgroundColor: accent }}
                      >
                        + Add
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {polaroidPhotos.map((item, idx) => {
                      const defaultSrcs = [selectedTeddyImg, "/moon1.webp", "/cake1.webp", selectedFinaleTeddyImg];
                      return (
                        <div key={idx} className="bg-slate-50/80 rounded-xl border border-slate-200/80 p-2 flex flex-col gap-1.5 relative">
                          {polaroidPhotos.length > 2 && (
                            <button
                              type="button"
                              onClick={() => onRemovePolaroid(idx)}
                              title="Remove this Polaroid"
                              className="absolute -top-1.5 -right-1.5 z-20 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center cursor-pointer shadow-xs hover:bg-rose-600"
                            >
                              ×
                            </button>
                          )}
                          <div
                            className="w-full aspect-square rounded-lg overflow-hidden flex items-center justify-center relative"
                            style={{ backgroundColor: item.bg }}
                          >
                            {item.customSrc ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.customSrc} alt={item.caption} className="w-full h-full object-cover" />
                            ) : (
                              <Image src={defaultSrcs[idx % defaultSrcs.length]} alt={item.caption} width={70} height={70} className="w-3/4 h-auto object-contain" />
                            )}
                            {item.customSrc && (
                              <button
                                onClick={() => resetPolaroidPhoto(idx)}
                                title="Reset to default"
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-[10px] flex items-center justify-center cursor-pointer hover:bg-black/80"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                          <input
                            type="text"
                            value={item.caption}
                            onChange={(e) => handlePolaroidCaption(idx, e.target.value)}
                            placeholder={`Caption ${idx + 1}`}
                            className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px] text-slate-800 focus:outline-none focus:border-slate-400"
                          />
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex gap-0.5">
                              {["top", "center", "bottom"].map((pos) => (
                                <button
                                  key={pos}
                                  type="button"
                                  onClick={() => handlePolaroidCrop(idx, pos)}
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer ${
                                    (item.cropPos || "center") === pos
                                      ? "bg-slate-900 text-white"
                                      : "bg-white text-slate-500 border border-slate-200"
                                  }`}
                                  title={`Crop focus: ${pos}`}
                                >
                                  {pos[0].toUpperCase()}
                                </button>
                              ))}
                            </div>
                            <div className="flex gap-0.5">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMovePolaroid(idx, -1)}
                                className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 text-[9px] font-bold cursor-pointer disabled:opacity-35"
                                title="Move left"
                              >
                                ←
                              </button>
                              <button
                                type="button"
                                disabled={idx === polaroidPhotos.length - 1}
                                onClick={() => handleMovePolaroid(idx, 1)}
                                className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 text-[9px] font-bold cursor-pointer disabled:opacity-35"
                                title="Move right"
                              >
                                →
                              </button>
                            </div>
                          </div>
                          <label className="w-full py-1 px-2 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold text-center cursor-pointer transition-all">
                            <span>{item.customSrc ? "Change Photo" : "📷 Upload"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handlePolaroidUpload(idx, e)}
                              className="hidden"
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Tabbed Character Teddy Selector */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      🧸 Character Mascot
                    </span>
                    <div className="flex bg-slate-100 rounded-xl p-0.5 border border-slate-200/80">
                      <button
                        type="button"
                        onClick={() => setCharTab("screen3")}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                          charTab === "screen3" ? "bg-slate-900 text-white shadow-2xs" : "text-slate-600"
                        }`}
                      >
                        Slide 3 Room
                      </button>
                      <button
                        type="button"
                        onClick={() => setCharTab("screen8")}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                          charTab === "screen8" ? "bg-slate-900 text-white shadow-2xs" : "text-slate-600"
                        }`}
                      >
                        Slide 8 Finale
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {IMAGE_OPTIONS.teddy.map((img) => {
                      const isSelected =
                        charTab === "screen3"
                          ? selectedTeddyImg === img.path
                          : selectedFinaleTeddyImg === img.path;
                      return (
                        <div
                          key={img.path}
                          onClick={() =>
                            charTab === "screen3"
                              ? setSelectedTeddyImg(img.path)
                              : setSelectedFinaleTeddyImg(img.path)
                          }
                          className={`p-2 rounded-xl border flex flex-col items-center cursor-pointer transition-all ${
                            isSelected
                              ? "border-slate-900 bg-slate-900/5 shadow-xs"
                              : "border-slate-200 bg-white hover:bg-slate-50"
                          }`}
                        >
                          <div className="w-12 h-12 flex items-center justify-center">
                            <Image src={img.path} alt={img.label} width={48} height={48} className="max-h-full w-auto object-contain" />
                          </div>
                          <span className="text-[10px] font-semibold text-center mt-1 text-slate-700 leading-tight">
                            {img.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: SHARE & DESIGNER QR STUDIO */}
            {activeTab === "share" && (
              <div className="space-y-3">
                {/* Shareable Link, URL Health & WhatsApp Card */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Shareable Surprise Link
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        shareableLink.length < 450
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : shareableLink.length < 950
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}
                    >
                      {shareableLink.length} chars • {shareableLink.length < 450 ? "⚡ Instant Scan" : shareableLink.length < 950 ? "Good QR" : "Dense QR"}
                    </span>
                  </div>
                  {hasLocalBlobMedia && (
                    <div className="px-2.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[10px] text-amber-800 leading-snug">
                      ⚠️ <strong>Local media detected:</strong> Uploaded Polaroid photos, Voice Greeting, or Custom MP3 stay on this device and won&apos;t transfer inside URL-hash links.
                    </div>
                  )}
                  {(shareableLink.includes("localhost") || shareableLink.includes("127.0.0.1")) && (
                    <div className="px-2.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-[10px] text-sky-800 leading-snug">
                      🌐 <strong>Localhost link:</strong> WhatsApp par `localhost` clickable link nahi banta — live deploy (`https://...`) ya LAN IP daalne par link aur QR dono clickable ho jayenge!
                    </div>
                  )}
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      readOnly
                      value={shareableLink}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-[11px] font-mono select-all truncate text-slate-700"
                    />
                    <button
                      onClick={handleCopyLink}
                      className="px-3.5 py-2 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shrink-0 shadow-xs"
                      style={{ backgroundColor: accent }}
                    >
                      {copiedLink ? "Copied ✓" : "Copy"}
                    </button>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                      🌐 Custom Host / LAN IP (Optional, e.g. http://192.168.1.5:3000)
                    </label>
                    <input
                      type="text"
                      value={customShareHost}
                      onChange={(e) => setCustomShareHost(e.target.value)}
                      placeholder="Leave blank to use current domain"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 text-[11px] font-mono text-slate-700 focus:outline-none focus:border-slate-400"
                    />
                  </div>
                  {/* Creative Invite Message Composer */}
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Creative Invite Message
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {INVITE_MESSAGE_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => setInviteTone?.(tpl.id)}
                          className={`px-2 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                            inviteTone === tpl.id
                              ? "text-white border-transparent shadow-2xs"
                              : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                          style={inviteTone === tpl.id ? { backgroundColor: accent } : undefined}
                        >
                          {tpl.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          if (!customInviteMsg.trim()) {
                            setCustomInviteMsg?.(formattedInviteMsg);
                          }
                          setInviteTone?.("custom");
                        }}
                        className={`px-2 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                          inviteTone === "custom"
                            ? "text-white border-transparent shadow-2xs"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                        style={inviteTone === "custom" ? { backgroundColor: accent } : undefined}
                      >
                        ✏️ Custom
                      </button>
                    </div>

                    {inviteTone === "custom" ? (
                      <textarea
                        rows={4}
                        value={customInviteMsg}
                        onChange={(e) => setCustomInviteMsg?.(e.target.value)}
                        placeholder="Write your custom invite... (use {name}, {sender}, {link}, {qr})"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 text-[11px] text-slate-700 focus:outline-none focus:border-slate-400"
                      />
                    ) : (
                      <p className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[10.5px] text-slate-600 leading-relaxed whitespace-pre-line break-words">
                        {formattedInviteMsg}
                      </p>
                    )}

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText(formattedInviteMsg);
                            setCopiedInvite(true);
                            setTimeout(() => setCopiedInvite(false), 2000);
                          }
                        }}
                        className="flex-1 py-2.5 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-[11px] cursor-pointer transition-all"
                      >
                        {copiedInvite ? "Copied ✓" : "Copy Msg 📋"}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (qrCanvasRef.current) {
                            try {
                              const blob = await new Promise((res) =>
                                qrCanvasRef.current.toBlob(res, "image/png")
                              );
                              if (blob) {
                                // Mobile / OS Share Sheet: attach QR image + text directly
                                if (navigator.share && navigator.canShare) {
                                  const file = new File([blob], `birthday-qr-${recipientName}.png`, {
                                    type: "image/png"
                                  });
                                  if (navigator.canShare({ files: [file] })) {
                                    await navigator.share({
                                      files: [file],
                                      title: `Birthday Surprise for ${recipientName}`,
                                      text: formattedInviteMsg
                                    });
                                    return;
                                  }
                                }
                                // Desktop WhatsApp: copy QR image to clipboard so user can Ctrl+V in the same message
                                if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
                                  await navigator.clipboard.write([
                                    new ClipboardItem({ "image/png": blob })
                                  ]);
                                  setQrCopiedHint(true);
                                  setTimeout(() => setQrCopiedHint(false), 6000);
                                }
                              }
                            } catch {}
                          }
                          handleShareWhatsApp();
                        }}
                        className="flex-1 py-2.5 px-2.5 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-xl font-bold flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer text-[11px] active:scale-95"
                      >
                        <span>WhatsApp + QR 📲</span>
                      </button>
                    </div>
                    {qrCopiedHint && (
                      <p className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                        ✅ QR Image copied! WhatsApp mein message ke saath <strong>Ctrl+V</strong> dabakar QR image attach kar dein.
                      </p>
                    )}
                  </div>
                </div>

                {/* Designer QR Card */}
                <div className="designer-qr-card relative p-4 rounded-2xl text-center flex flex-col items-center overflow-hidden border border-slate-200/80 shadow-xs bg-white">
                  <div className="absolute top-2.5 left-2.5 w-6 h-6 pointer-events-none opacity-85">
                    <Image src="/yellow-star1.webp" alt="Star" width={24} height={24} className="w-full h-auto" />
                  </div>
                  <div className="absolute top-2.5 right-2.5 w-6 h-6 pointer-events-none opacity-85">
                    <Image src="/heart1.webp" alt="Heart" width={24} height={24} className="w-full h-auto" />
                  </div>

                  <span
                    className="px-2.5 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase mb-1 text-white"
                    style={{ backgroundColor: accent }}
                  >
                    ✨ Birthday Invitation
                  </span>
                  <h4 className="font-serif-display text-lg font-bold text-slate-800 leading-tight">
                    For {recipientName}
                  </h4>
                  <p className="text-[10px] italic text-slate-500 mb-2.5">
                    From {inputSender || "Riya"} • {inputDate || "28 September"}
                  </p>

                  <div className="relative p-2 bg-white rounded-2xl shadow-md border border-slate-200">
                    <canvas
                      ref={qrCanvasRef}
                      className="w-[184px] h-[184px] rounded-xl block"
                      aria-label="Scannable Birthday Surprise QR Code"
                    />
                  </div>

                  <p className="text-[10px] font-medium text-slate-600 mt-2">
                    📱 Point phone camera to scan &amp; open link
                  </p>

                  {typeof window !== "undefined" && window.location.hostname === "localhost" && (
                    <p className="mt-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[9px] text-amber-800 max-w-[260px]">
                      Tip: Phone par open karne ke liye deployed URL ya apna LAN IP (e.g. 192.168.x.x:3000) use karein.
                    </p>
                  )}

                  {/* QR Pattern, Ink & Emblem Controls */}
                  <div className="w-full mt-3 pt-3 border-t border-slate-100 space-y-2.5 text-left">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-600 mb-1">
                        🎨 QR Pattern
                      </span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {QR_PATTERNS.map((pat) => (
                          <button
                            key={pat.id}
                            type="button"
                            onClick={() => setQrPattern(pat.id)}
                            className={`py-1.5 px-1 rounded-xl text-[10px] font-bold border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                              qrPattern === pat.id
                                ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            <span className="text-xs leading-none">{pat.icon}</span>
                            <span>{pat.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1">
                        <span className="block text-[10px] font-bold text-slate-600 mb-1">
                          🖌️ Ink Color
                        </span>
                        <div className="flex gap-1.5">
                          {QR_COLOR_STYLES.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setQrColorStyle(c.id)}
                              title={c.label}
                              className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                                qrColorStyle === c.id
                                  ? "border-slate-900 scale-110 shadow-xs"
                                  : "border-white shadow-xs opacity-80 hover:opacity-100"
                              }`}
                              style={{ background: `linear-gradient(135deg, ${c.from}, ${c.eye})` }}
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-[10px] font-bold text-slate-600 mb-1">
                          ✨ Center Icon
                        </span>
                        <div className="flex gap-1">
                          {QR_EMBLEMS.map((em) => (
                            <button
                              key={em.label}
                              type="button"
                              onClick={() => setQrEmblem(em.id)}
                              title={em.label}
                              className={`w-6 h-6 rounded-lg text-[11px] flex items-center justify-center border cursor-pointer transition-all ${
                                qrEmblem === em.id
                                  ? "bg-slate-900 border-slate-900 text-white font-bold"
                                  : "bg-slate-50 border-slate-200 text-slate-600"
                              }`}
                            >
                              {em.id || "—"}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadDesignerQrCard}
                    className="mt-3 w-full py-2 px-4 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
                    style={{ backgroundColor: accent }}
                  >
                    <span>Download Designer QR Card</span>
                    <span>📥</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* STUDIO FOOTER ACTION BAR */}
        <div className="px-4 py-3 border-t border-slate-200/80 bg-white/95 backdrop-blur-xs flex items-center gap-2 shrink-0">
          <button
            onClick={onApplyChanges}
            className="flex-1 py-2.5 rounded-xl text-white text-xs sm:text-sm font-bold cursor-pointer shadow-sm transition-all hover:opacity-95 active:scale-[0.99]"
            style={{ backgroundColor: accent }}
          >
            Apply Changes Live ✨
          </button>
          <button
            onClick={() => {
              onApplyChanges();
              onClose();
            }}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold cursor-pointer transition-all"
          >
            Done ✓
          </button>
        </div>
      </div>
    </div>
  );
}
