"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { THEMES, DEFAULT_LETTER, FONT_MOODS, STUDIO_FONT_COLORS, SLIDE_LIST, INVITE_MESSAGE_TEMPLATES, DEFAULT_STUDIO_CONFIG } from "@/constants/birthdayConfig";
import { encodeSharePayloadCompressed, encodeSharePayloadSync, decodeSharePayload } from "@/utils/shareCodec";
import { compressImageFile } from "@/utils/imageCompress";
import { saveCustomAudioTrack, loadCustomAudioTrack, clearCustomAudioTrack } from "@/utils/audioStore";
import { savePolaroidPhotos, loadPolaroidPhotos, clearPolaroidPhotos } from "@/utils/imageStore";
import { MusicBoxEngine } from "@/utils/musicBox";
import CursorSparkles from "@/components/effects/CursorSparkles";
import Screen1Envelope from "@/components/screens/Screen1Envelope";
import Screen2DarkRoom from "@/components/screens/Screen2DarkRoom";
import Screen3PartyRoom from "@/components/screens/Screen3PartyRoom";
import Screen4CakeCutting from "@/components/screens/Screen4CakeCutting";
import Screen5MakeWish from "@/components/screens/Screen5MakeWish";
import Screen6Memories from "@/components/screens/Screen6Memories";
import Screen7Letter from "@/components/screens/Screen7Letter";
import Screen8Finale from "@/components/screens/Screen8Finale";
import CountdownGate from "@/components/screens/CountdownGate";

const AdminStudio = dynamic(() => import("@/components/admin/AdminStudio"), {
  ssr: false
});

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [ambientMode, setAmbientMode] = useState("none");
  const [cakeSliced, setCakeSliced] = useState(false);
  const [isKnifeCutting, setIsKnifeCutting] = useState(false);
  const [knifeRevealed, setKnifeRevealed] = useState(false);
  const [candlesBlown, setCandlesBlown] = useState([false, false, false]);
  const [wishMade, setWishMade] = useState(false);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);

  const [lightsFlooding, setLightsFlooding] = useState(false);
  const [bulbLit, setBulbLit] = useState(false);
  const [isScreenExiting, setIsScreenExiting] = useState(false);
  const [zoomedPolaroid, setZoomedPolaroid] = useState(null);

  // Customization state
  const [recipientName, setRecipientName] = useState("Aarav");
  const [senderName, setSenderName] = useState("Riya");
  const [birthdayDate, setBirthdayDate] = useState("28 September");
  const [currentTheme, setCurrentTheme] = useState("theme-pastel-pink");
  const [selectedMelody, setSelectedMelody] = useState("classic");
  const [selectedTeddyImg, setSelectedTeddyImg] = useState("/teddy-gift1.webp");
  const [selectedFinaleTeddyImg, setSelectedFinaleTeddyImg] = useState("/ballon teady1.webp");
  const [polaroidPhotos, setPolaroidPhotos] = useState([
    { customSrc: null, caption: "that sunny picnic", bg: "#fdf2d6", rot: "-rotate-3", cropPos: "center" },
    { customSrc: null, caption: "counting stars", bg: "#221e38", rot: "rotate-3", cropPos: "center" },
    { customSrc: null, caption: "the great baking disaster", bg: "#fceae8", rot: "-rotate-2", cropPos: "center" },
    { customSrc: null, caption: "top of the world", bg: "#f5e1f7", rot: "rotate-2", cropPos: "center" }
  ]);
  const [letterContent, setLetterContent] = useState(DEFAULT_LETTER);
  const [giftVoucherText, setGiftVoucherText] = useState("1 Free Coffee Date & Movie Night ☕🎬");
  const [giftType, setGiftType] = useState("voucher");
  const [countdownTarget, setCountdownTarget] = useState("");
  const [countdownUnlocked, setCountdownUnlocked] = useState(false);
  const [nowTimestamp, setNowTimestamp] = useState(0);

  useEffect(() => {
    const syncNow = () => setNowTimestamp(Date.now());
    queueMicrotask(syncNow);
    const id = setInterval(syncNow, 15000);
    return () => clearInterval(id);
  }, []);
  const [voiceNoteUrl, setVoiceNoteUrl] = useState(null);
  const [isSharedGiftView, setIsSharedGiftView] = useState(false);
  const [beatTick, setBeatTick] = useState(0);
  const [draftLoaded, setDraftLoaded] = useState(false);

  // Custom Audio State (Instagram style trimmer)
  const [customAudioUrl, setCustomAudioUrl] = useState(null);
  const [sharedAudioUrl, setSharedAudioUrl] = useState("");
  const [audioUploadStatus, setAudioUploadStatus] = useState(""); // "" | "uploading" | "uploaded" | error msg
  const [customAudioName, setCustomAudioName] = useState("");
  const [audioDuration, setAudioDuration] = useState(30);
  const [trimStart, setTrimStart] = useState(0);
  const [trimWindow, setTrimWindow] = useState(30);
  const [inviteTone, setInviteTone] = useState("cozy");
  const [customInviteMsg, setCustomInviteMsg] = useState("");
  const [compressedHash, setCompressedHash] = useState("");
  const [shortWishId, setShortWishId] = useState("");
  const [isAudioPreviewing, setIsAudioPreviewing] = useState(false);
  const customAudioRef = useRef(null);
  const shouldAutoResumeRef = useRef(false);
  const savedResumeTimeRef = useRef(0);
  const musicStateLoadedRef = useRef(false);

  // Admin Sidebar State
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState("details");
  const [adminPin, setAdminPin] = useState("");
  const [inputAdminPin, setInputAdminPin] = useState("");
  const [isPinPromptOpen, setIsPinPromptOpen] = useState(false);
  const [pinAttempt, setPinAttempt] = useState("");
  const [pinError, setPinError] = useState(false);

  // V4 Studio Enhancements State
  const [cakeFlavor, setCakeFlavor] = useState("strawberry");
  const [cakeTopperText, setCakeTopperText] = useState("");
  const [inputCakeTopper, setInputCakeTopper] = useState("");
  const [fontMood, setFontMood] = useState("serif");
  const [studioFontColor, setStudioFontColor] = useState("plum");
  const [skipMemoriesSlide, setSkipMemoriesSlide] = useState(false);
  const [studioConfig, setStudioConfig] = useState(DEFAULT_STUDIO_CONFIG);
  const [customShareHost, setCustomShareHost] = useState("");
  const [isGuestPreview, setIsGuestPreview] = useState(false);
  const [profiles, setProfiles] = useState([]);
  const [activeProfileId, setActiveProfileId] = useState("current");

  // Form inputs for admin panel
  const [inputRecipient, setInputRecipient] = useState("Aarav");
  const [inputSender, setInputSender] = useState("Riya");
  const [inputDate, setInputDate] = useState("28 September");
  const [inputLetter, setInputLetter] = useState(DEFAULT_LETTER.join("\n\n"));
  const [inputGiftVoucher, setInputGiftVoucher] = useState("1 Free Coffee Date & Movie Night ☕🎬");
  const [inputCountdown, setInputCountdown] = useState("");

  // Audio & Canvas Refs
  const musicBoxRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const confettiParticles = useRef([]);
  const animFrameRef = useRef(null);

  // Cake Swipe Refs
  const isSwipingCakeRef = useRef(false);
  const swipeStartYRef = useRef(0);
  const touchNavStartRef = useRef(null);
  const [sliceProgress, setSliceProgress] = useState(0);

  // Wish stars
  const [wishStars, setWishStars] = useState([]);

  const uploadDataUrlToServer = async (dataUrl) => {
    try {
      const res = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl })
      });
      if (!res.ok) return null;
      const json = await res.json();
      return json?.url || null;
    } catch {
      return null;
    }
  };

  const uploadFileToServer = async (file, kind = "audio") => {
    // 1. Try direct signed Browser -> Cloudinary upload (bypasses 4.5MB Vercel limit!)
    try {
      const signRes = await fetch("/api/media/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind })
      });
      if (signRes.ok) {
        const sign = await signRes.json();
        if (sign?.enabled && sign.cloudName && sign.signature) {
          const fd = new FormData();
          fd.append("file", file);
          fd.append("api_key", sign.apiKey);
          fd.append("timestamp", sign.timestamp);
          fd.append("folder", sign.folder);
          fd.append("public_id", sign.publicId);
          fd.append("signature", sign.signature);
          const cldUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(sign.cloudName)}/${sign.resourceType}/upload`;
          const cldRes = await fetch(cldUrl, { method: "POST", body: fd });
          const cldData = await cldRes.json().catch(() => ({}));
          if (cldRes.ok && cldData?.secure_url) {
            return { url: cldData.secure_url, provider: "cloudinary", error: null };
          }
          return {
            url: null,
            provider: "cloudinary",
            error: cldData?.error?.message || `Cloudinary HTTP ${cldRes.status}`
          };
        }
      }
    } catch (err) {
      console.warn("Direct Cloudinary upload failed, trying /api/media:", err?.message);
    }

    // 2. Fallback: upload via /api/media
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/media", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { url: null, error: json?.error || `HTTP ${res.status}` };
      }
      return { url: json?.url || null, provider: json?.provider || "local", error: null };
    } catch (err) {
      return { url: null, error: err?.message || "Network error" };
    }
  };

  const handlePolaroidUpload = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressedUrl = await compressImageFile(file);
    if (!compressedUrl) return;
    setPolaroidPhotos((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, customSrc: compressedUrl, sharedUrl: null } : item
      )
    );
    // Upload to /api/media so shared links include this image
    const serverUrl = compressedUrl.startsWith("data:")
      ? await uploadDataUrlToServer(compressedUrl)
      : (await uploadFileToServer(file, "image"))?.url;
    if (serverUrl) {
      setPolaroidPhotos((prev) =>
        prev.map((item, idx) => (idx === index ? { ...item, sharedUrl: serverUrl } : item))
      );
    }
  };

  const handlePolaroidCaption = (index, newCaption) => {
    setPolaroidPhotos((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, caption: newCaption } : item))
    );
  };

  const deleteMediaFromServer = (sharedUrl, type = "image") => {
    if (!sharedUrl) return;
    try {
      const m = String(sharedUrl).match(/[?&]id=([^&]+)/);
      if (m?.[1]) {
        fetch(`/api/media?id=${encodeURIComponent(m[1])}&type=${type}`, { method: "DELETE" }).catch(() => {});
      }
    } catch {}
  };

  const resetPolaroidPhoto = (index) => {
    const prevItem = polaroidPhotos[index];
    if (prevItem?.sharedUrl) deleteMediaFromServer(prevItem.sharedUrl, "image");
    setPolaroidPhotos((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, customSrc: null, sharedUrl: null } : item))
    );
  };

  const handleAddPolaroid = () => {
    setPolaroidPhotos((prev) => {
      if (prev.length >= 6) return prev;
      const bgs = ["#fdf2d6", "#221e38", "#fceae8", "#f5e1f7", "#e0f2fe", "#dcfce7"];
      const rots = ["-rotate-3", "rotate-3", "-rotate-2", "rotate-2", "-rotate-1", "rotate-1"];
      const i = prev.length;
      return [
        ...prev,
        { customSrc: null, caption: `sweet memory #${i + 1}`, bg: bgs[i % bgs.length], rot: rots[i % rots.length], cropPos: "center" }
      ];
    });
  };

  const handleRemovePolaroid = (index) => {
    setPolaroidPhotos((prev) => (prev.length <= 2 ? prev : prev.filter((_, idx) => idx !== index)));
  };

  const handlePolaroidCrop = (index, cropPos) => {
    setPolaroidPhotos((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, cropPos } : item))
    );
  };

  const handleMovePolaroid = (index, direction) => {
    setPolaroidPhotos((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleSaveSelfieToPolaroid = async (dataUrl) => {
    let targetIdx = 0;
    setPolaroidPhotos((prev) => {
      const emptyIdx = prev.findIndex((p) => !p.customSrc);
      targetIdx = emptyIdx !== -1 ? emptyIdx : 0;
      return prev.map((item, idx) =>
        idx === targetIdx
          ? {
              ...item,
              customSrc: dataUrl,
              sharedUrl: null,
              caption: item.customSrc ? item.caption : "party selfie! 📸"
            }
          : item
      );
    });
    const serverUrl = await uploadDataUrlToServer(dataUrl);
    if (serverUrl) {
      setPolaroidPhotos((prev) =>
        prev.map((item, idx) => (idx === targetIdx ? { ...item, sharedUrl: serverUrl } : item))
      );
    }
  };

  const handleVoicePlayChange = (playing) => {
    if (musicBoxRef.current) {
      musicBoxRef.current.setDucked(playing);
    }
    if (customAudioRef.current) {
      customAudioRef.current.volume = playing ? 0.18 : 1.0;
    }
  };

  // Build compact share payload (omit unchanged defaults)
  const sharePayload = useMemo(() => {
    const payload = {};
    if (recipientName !== "Aarav") payload.r = recipientName;
    if (senderName !== "Riya") payload.s = senderName;
    if (birthdayDate !== "28 September") payload.d = birthdayDate;
    if (currentTheme !== "theme-pastel-pink") payload.t = currentTheme;
    if (selectedMelody !== "classic") payload.m = selectedMelody;
    if (selectedTeddyImg !== "/teddy-gift1.webp") payload.ti = selectedTeddyImg;
    if (selectedFinaleTeddyImg !== "/ballon teady1.webp") payload.fi = selectedFinaleTeddyImg;
    if (JSON.stringify(letterContent) !== JSON.stringify(DEFAULT_LETTER)) payload.l = letterContent;
    if (giftVoucherText !== "1 Free Coffee Date & Movie Night ☕🎬") payload.g = giftVoucherText;
    if (giftType !== "voucher") payload.gt = giftType;
    if (countdownTarget) payload.cd = countdownTarget;
    if (cakeFlavor !== "strawberry") payload.cf = cakeFlavor;
    if (cakeTopperText) payload.ct = cakeTopperText;
    if (fontMood !== "serif") payload.fm = fontMood;
    if (skipMemoriesSlide) payload.sm = 1;
    const scDiff = {};
    for (const [k, v] of Object.entries(studioConfig)) {
      if (JSON.stringify(v) !== JSON.stringify(DEFAULT_STUDIO_CONFIG[k])) {
        scDiff[k] = v;
      }
    }
    if (Object.keys(scDiff).length > 0) payload.sc = scDiff;
    if (polaroidPhotos.some((p) => p.sharedUrl)) {
      payload.p = polaroidPhotos.map((p) => ({
        u: p.sharedUrl || null,
        c: p.caption || "",
        b: p.bg || "#fdf2d6",
        r: p.rot || "-rotate-2",
        cp: p.cropPos || "center"
      }));
    }
    if (sharedAudioUrl) {
      payload.au = {
        u: sharedAudioUrl,
        n: customAudioName || "Birthday Song",
        ts: trimStart,
        tw: trimWindow
      };
    }
    return payload;
  }, [
    recipientName,
    senderName,
    birthdayDate,
    currentTheme,
    selectedMelody,
    selectedTeddyImg,
    selectedFinaleTeddyImg,
    letterContent,
    giftVoucherText,
    giftType,
    countdownTarget,
    cakeFlavor,
    cakeTopperText,
    fontMood,
    skipMemoriesSlide,
    studioConfig,
    polaroidPhotos,
    sharedAudioUrl,
    customAudioName,
    trimStart,
    trimWindow
  ]);

  // Asynchronously deflate-compress share payload and generate short /w/[id]
  useEffect(() => {
    let cancelled = false;
    if (Object.keys(sharePayload).length === 0) {
      queueMicrotask(() => {
        if (!cancelled) {
          setCompressedHash("");
          setShortWishId("");
        }
      });
      return;
    }
    const timer = setTimeout(async () => {
      const hash = await encodeSharePayloadCompressed(sharePayload);
      if (cancelled) return;
      setCompressedHash(hash);
      const wishMeta = {
        recipientName,
        senderName,
        birthdayDate,
        letterContent,
        mediaUrls: polaroidPhotos.map((p) => p.sharedUrl).filter(Boolean),
        audioUrl: sharedAudioUrl || ""
      };
      try {
        if (shortWishId) {
          // UPDATE existing wish in-place (keeps the same /w/[id] link!)
          await fetch("/api/wish", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: shortWishId, hash, meta: wishMeta })
          });
        } else {
          // CREATE new short wish
          const res = await fetch("/api/wish", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ hash, meta: wishMeta })
          });
          if (res.ok) {
            const json = await res.json();
            if (!cancelled && json?.id) setShortWishId(json.id);
          }
        }
      } catch {}
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    sharePayload,
    shortWishId,
    recipientName,
    senderName,
    birthdayDate,
    letterContent,
    polaroidPhotos,
    sharedAudioUrl
  ]);

  const getShareUrl = useCallback(() => {
    if (typeof window === "undefined") return "";
    const origin = customShareHost.trim().replace(/\/+$/, "") || window.location.origin;
    const baseUrl = `${origin}${window.location.pathname}`;
    if (Object.keys(sharePayload).length === 0) return baseUrl;
    if (shortWishId) {
      return `${origin}/w/${shortWishId}`;
    }
    try {
      const encoded = compressedHash || encodeSharePayloadSync(sharePayload);
      return `${baseUrl}#${encoded}`;
    } catch {
      return baseUrl;
    }
  }, [sharePayload, compressedHash, shortWishId, customShareHost]);

  // Read URL Hash once on mount
  useEffect(() => {
    const handleHashLoad = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const forceAdmin = params.get("admin") === "1";
        const hash = window.location.hash.slice(1);
        if (!hash) return;
        if (!forceAdmin) {
          setIsSharedGiftView(true);
        }
        const data = await decodeSharePayload(hash);
        if (!data) return;
        if (data.r) {
          setRecipientName(data.r);
          setInputRecipient(data.r);
        }
        if (data.s) {
          setSenderName(data.s);
          setInputSender(data.s);
        }
        if (data.d) {
          setBirthdayDate(data.d);
          setInputDate(data.d);
        }
        if (data.t) setCurrentTheme(data.t);
        if (data.m) setSelectedMelody(data.m);
        if (data.ti) setSelectedTeddyImg(data.ti);
        if (data.fi) setSelectedFinaleTeddyImg(data.fi);
        if (data.g) {
          setGiftVoucherText(data.g);
          setInputGiftVoucher(data.g);
        }
        if (data.gt) setGiftType(data.gt);
        if (data.cd) {
          setCountdownTarget(data.cd);
          setInputCountdown(data.cd);
        }
        if (data.l && Array.isArray(data.l)) {
          setLetterContent(data.l);
          setInputLetter(data.l.join("\n\n"));
        }
        if (data.cf) setCakeFlavor(data.cf);
        if (data.ct) {
          setCakeTopperText(data.ct);
          setInputCakeTopper(data.ct);
        }
        if (data.fm) setFontMood(data.fm);
        if (data.sm) setSkipMemoriesSlide(true);
        if (data.sc && typeof data.sc === "object") {
          setStudioConfig({ ...DEFAULT_STUDIO_CONFIG, ...data.sc });
        }
        if (Array.isArray(data.p) && data.p.length >= 2) {
          setPolaroidPhotos(
            data.p.map((p) => ({
              customSrc: p.u || null,
              sharedUrl: p.u || null,
              caption: p.c || "",
              bg: p.b || "#fdf2d6",
              rot: p.r || "-rotate-2",
              cropPos: p.cp || "center"
            }))
          );
        }
        if (data.au && typeof data.au === "object" && data.au.u) {
          setCustomAudioUrl(data.au.u);
          setSharedAudioUrl(data.au.u);
          setCustomAudioName(data.au.n || "Birthday Song");
          if (typeof data.au.ts === "number") setTrimStart(data.au.ts);
          if (typeof data.au.tw === "number" && data.au.tw >= 5) setTrimWindow(data.au.tw);
        }
      } catch (e) {
        console.warn("Invalid URL hash data", e);
      }
    };
    handleHashLoad();

    // Load saved profiles list
    try {
      const savedProfiles = localStorage.getItem("birthday_wish_profiles_v1");
      if (savedProfiles) {
        const parsed = JSON.parse(savedProfiles);
        if (Array.isArray(parsed)) queueMicrotask(() => setProfiles(parsed));
      }
    } catch {}

    // Load auto-saved local draft if not viewing a shared gift URL
    queueMicrotask(() => {
      if (!window.location.hash.slice(1)) {
        try {
          const saved = localStorage.getItem("birthday_wish_draft_v1");
          if (saved) {
            const d = JSON.parse(saved);
            if (d.recipientName) { setRecipientName(d.recipientName); setInputRecipient(d.recipientName); }
            if (d.senderName) { setSenderName(d.senderName); setInputSender(d.senderName); }
            if (d.birthdayDate) { setBirthdayDate(d.birthdayDate); setInputDate(d.birthdayDate); }
            if (d.currentTheme) setCurrentTheme(d.currentTheme);
            if (d.selectedMelody) setSelectedMelody(d.selectedMelody);
            if (d.selectedTeddyImg) setSelectedTeddyImg(d.selectedTeddyImg);
            if (d.selectedFinaleTeddyImg) setSelectedFinaleTeddyImg(d.selectedFinaleTeddyImg);
            if (d.giftVoucherText) { setGiftVoucherText(d.giftVoucherText); setInputGiftVoucher(d.giftVoucherText); }
            if (d.giftType) setGiftType(d.giftType);
            if (d.countdownTarget !== undefined) { setCountdownTarget(d.countdownTarget); setInputCountdown(d.countdownTarget); }
            if (d.adminPin) { setAdminPin(d.adminPin); setInputAdminPin(d.adminPin); }
            if (d.cakeFlavor) setCakeFlavor(d.cakeFlavor);
            if (d.cakeTopperText !== undefined) { setCakeTopperText(d.cakeTopperText); setInputCakeTopper(d.cakeTopperText); }
            if (d.fontMood) setFontMood(d.fontMood);
            if (d.studioFontColor) setStudioFontColor(d.studioFontColor);
            if (d.skipMemoriesSlide !== undefined) setSkipMemoriesSlide(Boolean(d.skipMemoriesSlide));
            if (d.studioConfig && typeof d.studioConfig === "object") {
              setStudioConfig({ ...DEFAULT_STUDIO_CONFIG, ...d.studioConfig });
            }
            if (d.customShareHost !== undefined) setCustomShareHost(d.customShareHost);
            if (Array.isArray(d.letterContent) && d.letterContent.length > 0) {
              setLetterContent(d.letterContent);
              setInputLetter(d.letterContent.join("\n\n"));
            }
            if (Array.isArray(d.polaroidPhotos) && d.polaroidPhotos.length >= 2) {
              setPolaroidPhotos(
                d.polaroidPhotos.map((p) => ({
                  ...p,
                  customSrc: p.customSrc && !String(p.customSrc).startsWith("blob:") ? p.customSrc : null,
                  cropPos: p.cropPos || "center"
                }))
              );
            }
          }
        } catch (e) {
          console.warn("Could not load draft", e);
        }
        // Restore full Polaroid images from IndexedDB (survives refreshes without 5MB localStorage limit)
        loadPolaroidPhotos().then((savedPhotos) => {
          if (savedPhotos) {
            setPolaroidPhotos(
              savedPhotos.map((p) => {
                const isRemovedDefault = p.customSrc === "/memory-2.jpg" || p.customSrc === "/memory-3.jpg";
                const cleanSrc = p.customSrc && !String(p.customSrc).startsWith("blob:") && !isRemovedDefault ? p.customSrc : null;
                return {
                  ...p,
                  customSrc: cleanSrc,
                  sharedUrl: isRemovedDefault ? null : p.sharedUrl || null,
                  cropPos: p.cropPos || "center"
                };
              })
            );
          }
        });
      }
      setDraftLoaded(true);
    });
  }, []);

  // Auto-save Admin draft to localStorage (debounced 450ms for zero-lag typing)
  useEffect(() => {
    if (!draftLoaded || isSharedGiftView) return;
    const timer = setTimeout(() => {
      try {
        const payload = {
          recipientName,
          senderName,
          birthdayDate,
          currentTheme,
          selectedMelody,
          selectedTeddyImg,
          selectedFinaleTeddyImg,
          giftVoucherText,
          giftType,
          countdownTarget,
          adminPin,
          cakeFlavor,
          cakeTopperText,
          fontMood,
          studioFontColor,
          skipMemoriesSlide,
          studioConfig,
          customShareHost,
          letterContent,
          polaroidPhotos: polaroidPhotos.map((p) => ({
            ...p,
            customSrc: null
          }))
        };
        localStorage.setItem("birthday_wish_draft_v1", JSON.stringify(payload));
        // Persist full Polaroid images in IndexedDB so local uploads survive refreshes
        savePolaroidPhotos(
          polaroidPhotos.map((p) => ({
            ...p,
            customSrc:
              p.customSrc && !String(p.customSrc).startsWith("blob:")
                ? p.customSrc
                : null
          }))
        );
      } catch (e) {
        console.warn("Could not save draft", e);
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [
    draftLoaded,
    isSharedGiftView,
    recipientName,
    senderName,
    birthdayDate,
    currentTheme,
    selectedMelody,
    selectedTeddyImg,
    selectedFinaleTeddyImg,
    giftVoucherText,
    giftType,
    countdownTarget,
    adminPin,
    cakeFlavor,
    cakeTopperText,
    fontMood,
    studioFontColor,
    skipMemoriesSlide,
    studioConfig,
    customShareHost,
    letterContent,
    polaroidPhotos
  ]);

  const currentStepRef = useRef(currentStep);
  useEffect(() => {
    currentStepRef.current = currentStep;
  }, [currentStep]);

  // Initialize MusicBox (only pulse beatTick on Slide 3 to avoid unnecessary re-renders)
  useEffect(() => {
    musicBoxRef.current = new MusicBoxEngine();
    musicBoxRef.current.setOnBeat(() => {
      if (currentStepRef.current === 3) {
        setBeatTick((t) => t + 1);
      }
    });
    return () => {
      if (musicBoxRef.current) musicBoxRef.current.stop();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Restore saved custom audio (IndexedDB) & music playback state across refresh
  useEffect(() => {
    // Do NOT overwrite shared link media with local IndexedDB music
    if (window.location.hash.slice(1)) {
      musicStateLoadedRef.current = true;
      return;
    }
    let cancelled = false;
    let savedState = null;
    try {
      const raw = localStorage.getItem("birthday_wish_music_state_v1");
      if (raw) savedState = JSON.parse(raw);
    } catch {}

    if (savedState && typeof savedState === "object") {
      if (typeof savedState.trimStart === "number" && savedState.trimStart >= 0) {
        queueMicrotask(() => setTrimStart(savedState.trimStart));
      }
      if (typeof savedState.trimWindow === "number" && savedState.trimWindow >= 5) {
        queueMicrotask(() => setTrimWindow(savedState.trimWindow));
      }
      if (typeof savedState.sharedAudioUrl === "string" && savedState.sharedAudioUrl) {
        queueMicrotask(() => setSharedAudioUrl(savedState.sharedAudioUrl));
      }
      savedResumeTimeRef.current =
        typeof savedState.currentTime === "number" && savedState.currentTime >= 0
          ? savedState.currentTime
          : savedState.trimStart || 0;
      shouldAutoResumeRef.current = Boolean(savedState.isPlaying);
    }

    loadCustomAudioTrack().then((record) => {
      if (cancelled) return;
      if (record && record.blob) {
        const restoredUrl = URL.createObjectURL(record.blob);
        setCustomAudioUrl(restoredUrl);
        setCustomAudioName(record.name || "Saved Custom Music");
      } else if (shouldAutoResumeRef.current && musicBoxRef.current) {
        // Attempt immediate resume for built-in Music Box
        try {
          musicBoxRef.current.start();
          setIsPlayingMusic(true);
          shouldAutoResumeRef.current = false;
        } catch {}
      }
      musicStateLoadedRef.current = true;
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-resume custom audio once restored, or on first user gesture if browser blocks autoplay
  useEffect(() => {
    if (!musicStateLoadedRef.current && !customAudioUrl) return;

    const tryResume = () => {
      if (!shouldAutoResumeRef.current) return;
      if (customAudioUrl && customAudioRef.current) {
        const audio = customAudioRef.current;
        const target = savedResumeTimeRef.current;
        if (target >= trimStart && target < trimStart + trimWindow) {
          try {
            audio.currentTime = target;
          } catch {}
        } else {
          try {
            audio.currentTime = trimStart;
          } catch {}
        }
        audio
          .play()
          .then(() => {
            setIsPlayingMusic(true);
            shouldAutoResumeRef.current = false;
          })
          .catch(() => {
            // Browser blocked autoplay until first interaction; listener below will resume
          });
      } else if (!customAudioUrl && musicBoxRef.current) {
        musicBoxRef.current.start();
        setIsPlayingMusic(true);
        shouldAutoResumeRef.current = false;
      }
    };

    tryResume();

    const onFirstGesture = () => {
      if (shouldAutoResumeRef.current) tryResume();
    };
    window.addEventListener("pointerdown", onFirstGesture);
    window.addEventListener("keydown", onFirstGesture);
    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
  }, [customAudioUrl, trimStart, trimWindow]);

  // Persist music playback state & trim settings continuously
  useEffect(() => {
    if (!musicStateLoadedRef.current) return;
    try {
      const prevRaw = localStorage.getItem("birthday_wish_music_state_v1");
      const prev = prevRaw ? JSON.parse(prevRaw) : {};
      localStorage.setItem(
        "birthday_wish_music_state_v1",
        JSON.stringify({
          ...prev,
          isPlaying: isPlayingMusic,
          trimStart,
          trimWindow,
          sharedAudioUrl,
          currentTime: customAudioRef.current?.currentTime || prev.currentTime || trimStart
        })
      );
    } catch {}
  }, [isPlayingMusic, trimStart, trimWindow, sharedAudioUrl]);

  // Sync melody
  useEffect(() => {
    if (musicBoxRef.current) {
      musicBoxRef.current.setMelody(selectedMelody);
    }
  }, [selectedMelody]);

  // Custom audio trim loop handler
  useEffect(() => {
    const audio = customAudioRef.current;
    if (!audio) return;
    let lastPersist = 0;
    const handleTimeUpdate = () => {
      if (audio.currentTime >= trimStart + trimWindow) {
        audio.currentTime = trimStart;
      }
      const now = Date.now();
      if (now - lastPersist > 1500) {
        lastPersist = now;
        try {
          localStorage.setItem(
            "birthday_wish_music_state_v1",
            JSON.stringify({
              isPlaying: !audio.paused,
              trimStart,
              trimWindow,
              currentTime: audio.currentTime
            })
          );
        } catch {}
      }
    };
    const syncDuration = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setAudioDuration(Math.floor(audio.duration));
      }
    };
    if (audio.readyState >= 1) syncDuration();
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", syncDuration);
    audio.addEventListener("durationchange", syncDuration);
    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", syncDuration);
      audio.removeEventListener("durationchange", syncDuration);
    };
  }, [trimStart, trimWindow, customAudioUrl]);

  // Update body classes based on step & theme
  useEffect(() => {
    const body = document.body;
    body.classList.remove(
      "dark-room",
      "pastel-stripes",
      ...THEMES.map((t) => t.id)
    );
    if (currentStep === 2) {
      body.classList.add("dark-room");
    } else if (currentStep === 3) {
      body.classList.add("pastel-stripes");
    } else {
      body.classList.add(currentTheme);
    }
  }, [currentStep, currentTheme]);

  // Confetti Setup
  useEffect(() => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const drawConfettiParticle = (ctx, p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      if (p.glyph) {
        ctx.font = p.isInitial ? "bold 13px sans-serif" : "13px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = p.color;
        ctx.fillText(p.glyph, 0, 0);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiParticles.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.continuous && p.y > canvas.height + 10) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }

        drawConfettiParticle(ctx, p);
      });

      confettiParticles.current = confettiParticles.current.filter(
        (p) => p.continuous || p.y < canvas.height + 20
      );

      if (confettiParticles.current.length > 0) {
        animFrameRef.current = requestAnimationFrame(render);
      } else {
        animFrameRef.current = null;
      }
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
    };
  }, []);

  const launchConfetti = useCallback((count = 75, continuous = false) => {
    if (studioConfig.confettiIntensity === "off") return;
    const mult =
      studioConfig.confettiIntensity === "gentle"
        ? 0.45
        : studioConfig.confettiIntensity === "party"
        ? 1.7
        : 1;
    const finalCount = Math.max(4, Math.round(count * mult));
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const maxCap = typeof window !== "undefined" && window.innerWidth < 640 ? 45 : 85;
    const cappedCount = Math.min(finalCount, maxCap);
    const colors = ["#f7a8b8", "#ffd166", "#b8e0d2", "#d5c2f0", "#ff8fa3", "#90dbf4"];
    const initial = (recipientName || "A").trim().charAt(0).toUpperCase() || "A";
    const glyphs = ["🎂", "💖", "✨", initial];
    for (let i = 0; i < cappedCount; i++) {
      const useGlyph = Math.random() < 0.25;
      const glyph = useGlyph ? glyphs[Math.floor(Math.random() * glyphs.length)] : null;
      confettiParticles.current.push({
        x: Math.random() * canvas.width,
        y: continuous ? -Math.random() * canvas.height : Math.random() * canvas.height * 0.4 - 40,
        w: Math.random() * 7 + 4,
        h: Math.random() * 4 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 2.4,
        vy: Math.random() * 2.5 + 1.6,
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 7,
        glyph,
        isInitial: glyph === initial,
        continuous
      });
    }

    if (!animFrameRef.current) {
      const ctx = canvas.getContext("2d");
      const render = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiParticles.current.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vRot;
          if (p.continuous && p.y > canvas.height + 10) {
            p.y = -10;
            p.x = Math.random() * canvas.width;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          if (p.glyph) {
            ctx.font = p.isInitial ? "bold 13px sans-serif" : "13px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = p.color;
            ctx.fillText(p.glyph, 0, 0);
          } else {
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          }
          ctx.restore();
        });

        confettiParticles.current = confettiParticles.current.filter(
          (p) => p.continuous || p.y < canvas.height + 20
        );

        if (confettiParticles.current.length > 0) {
          animFrameRef.current = requestAnimationFrame(render);
        } else {
          animFrameRef.current = null;
        }
      };
      animFrameRef.current = requestAnimationFrame(render);
    }
  }, [recipientName, studioConfig.confettiIntensity]);

  const toggleMusic = () => {
    if (customAudioUrl && customAudioRef.current) {
      const audio = customAudioRef.current;
      if (isPlayingMusic) {
        audio.pause();
        setIsPlayingMusic(false);
        setIsAudioPreviewing(false);
      } else {
        if (audio.currentTime < trimStart || audio.currentTime >= trimStart + trimWindow) {
          audio.currentTime = trimStart;
        }
        setIsAudioPreviewing(false);
        audio.play().then(() => setIsPlayingMusic(true)).catch(() => {});
      }
      return;
    }

    if (!musicBoxRef.current) return;
    const playing = musicBoxRef.current.toggle();
    setIsPlayingMusic(playing);
  };

  const handleAudioUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    if (customAudioUrl && customAudioUrl.startsWith("blob:")) {
      URL.revokeObjectURL(customAudioUrl);
    }
    saveCustomAudioTrack(file);
    const url = URL.createObjectURL(file);
    setCustomAudioUrl(url);
    setSharedAudioUrl("");
    setCustomAudioName(file.name);
    setTrimStart(0);
    savedResumeTimeRef.current = 0;
    setIsAudioPreviewing(false);
    if (musicBoxRef.current) musicBoxRef.current.stop();
    setIsPlayingMusic(false);

    // Probe real audio duration immediately so trim slider unlocks right away
    try {
      const probe = new Audio(url);
      probe.preload = "metadata";
      const onMeta = () => {
        if (Number.isFinite(probe.duration) && probe.duration > 0) {
          const dur = Math.floor(probe.duration);
          setAudioDuration(dur);
          setTrimWindow((prev) => Math.min(prev, Math.max(5, dur)));
        }
        probe.src = "";
      };
      probe.addEventListener("loadedmetadata", onMeta, { once: true });
      probe.addEventListener("durationchange", onMeta, { once: true });
    } catch {}

    // Upload to /api/media (direct signed Cloudinary CDN or local fallback) so shared links include this music
    setAudioUploadStatus("uploading");
    const result = await uploadFileToServer(file, "audio");
    if (result?.url) {
      setSharedAudioUrl(result.url);
      setAudioUploadStatus(result.provider === "cloudinary" ? "cloudinary" : "local");
    } else {
      setAudioUploadStatus(`error:${result?.error || "Upload failed"}`);
    }
  };

  const handleToggleAudioPreview = () => {
    const audio = customAudioRef.current;
    if (!audio) return;
    if (isAudioPreviewing) {
      audio.pause();
      setIsAudioPreviewing(false);
      setIsPlayingMusic(false);
    } else {
      if (musicBoxRef.current) musicBoxRef.current.stop();
      audio.currentTime = trimStart;
      audio
        .play()
        .then(() => {
          setIsAudioPreviewing(true);
          setIsPlayingMusic(true);
        })
        .catch(() => {});
    }
  };

  const activeSlideFlow = useMemo(() => {
    const order = Array.isArray(studioConfig.slideOrder) ? studioConfig.slideOrder : [1, 2, 3, 4, 5, 6, 7, 8];
    const filtered = order.filter(
      (id) => studioConfig.enabledSlides?.[id] !== false && !(id === 6 && skipMemoriesSlide)
    );
    return filtered.length > 0 ? filtered : [1, 8];
  }, [studioConfig.slideOrder, studioConfig.enabledSlides, skipMemoriesSlide]);

  const getNextStep = useCallback(
    (step) => {
      const idx = activeSlideFlow.indexOf(step);
      if (idx >= 0 && idx < activeSlideFlow.length - 1) return activeSlideFlow[idx + 1];
      return activeSlideFlow[activeSlideFlow.length - 1] || 8;
    },
    [activeSlideFlow]
  );

  const getPrevStep = useCallback(
    (step) => {
      const idx = activeSlideFlow.indexOf(step);
      if (idx > 0) return activeSlideFlow[idx - 1];
      return activeSlideFlow[0] || 1;
    },
    [activeSlideFlow]
  );

  const goToStep = useCallback((step, immediate = false) => {
    const applyStep = () => {
      setCurrentStep(step);
      setIsScreenExiting(false);
      if (step === 3) {
        launchConfetti(60, false);
      } else if (step === 8) {
        confettiParticles.current = [];
        launchConfetti(70, true);
      } else {
        confettiParticles.current = confettiParticles.current.filter((p) => !p.continuous);
      }
    };

    if (immediate) {
      applyStep();
      return;
    }

    setIsScreenExiting(true);
    setTimeout(applyStep, 260);
  }, [launchConfetti]);

  const handleOpenEnvelope = () => {
    if (envelopeOpened) return;
    setEnvelopeOpened(true);
    try {
      if (musicBoxRef.current) {
        musicBoxRef.current.playPaperRustle();
        musicBoxRef.current.playSparkleChime();
        if (customAudioUrl && customAudioRef.current) {
          musicBoxRef.current.stop();
          customAudioRef.current.currentTime = trimStart;
          customAudioRef.current
            .play()
            .then(() => setIsPlayingMusic(true))
            .catch(() => {});
        } else if (!isPlayingMusic) {
          musicBoxRef.current.start();
          setIsPlayingMusic(true);
        }
      }
    } catch (err) {
      console.warn("Audio start error:", err);
    }
    setTimeout(() => {
      goToStep(getNextStep(1));
    }, 700);
  };

  const handleTurnOnLights = () => {
    if (bulbLit) return;
    setBulbLit(true);
    if (musicBoxRef.current) musicBoxRef.current.playSparkleChime();
    setTimeout(() => {
      setLightsFlooding(true);
    }, 450);
    setTimeout(() => {
      goToStep(getNextStep(2), true);
      setTimeout(() => {
        setLightsFlooding(false);
      }, 120);
    }, 1150);
  };

  const allCandlesBlown = candlesBlown.every(Boolean);

  const handleBlowCandle = (index) => {
    if (candlesBlown[index]) return;
    const next = [...candlesBlown];
    next[index] = true;
    setCandlesBlown(next);
    if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(15);
    if (musicBoxRef.current) musicBoxRef.current.playSparkleChime();

    if (next.every(Boolean)) {
      setTimeout(() => {
        setKnifeRevealed(true);
        if (musicBoxRef.current) musicBoxRef.current.playSparkleChime();
      }, 420);
    }
  };

  const handleBlowAllCandles = () => {
    setCandlesBlown([true, true, true]);
    if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate([15, 25, 15]);
    if (musicBoxRef.current) musicBoxRef.current.playSparkleChime();
    setTimeout(() => {
      setKnifeRevealed(true);
      if (musicBoxRef.current) musicBoxRef.current.playSparkleChime();
    }, 420);
  };

  const completeCakeSlice = useCallback(() => {
    if (cakeSliced || isKnifeCutting) return;
    setIsKnifeCutting(true);
    setSliceProgress(0.25);
    if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(25);
    if (musicBoxRef.current) musicBoxRef.current.playSliceSound();

    setTimeout(() => setSliceProgress(0.55), 500);
    setTimeout(() => {
      setSliceProgress(0.85);
      if (musicBoxRef.current) musicBoxRef.current.playSliceSound();
    }, 980);

    setTimeout(() => {
      setCakeSliced(true);
      setIsKnifeCutting(false);
      setSliceProgress(1);
      if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate([20, 35, 20]);
      if (musicBoxRef.current) musicBoxRef.current.playSparkleChime();
      launchConfetti(55, false);
    }, 1650);
  }, [cakeSliced, isKnifeCutting, launchConfetti]);

  const onCakePointerDown = (e) => {
    if (!allCandlesBlown || cakeSliced || isKnifeCutting) return;
    isSwipingCakeRef.current = true;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    swipeStartYRef.current = clientY;
    setSliceProgress(0.12);
  };

  const onCakePointerMove = (e) => {
    if (!allCandlesBlown || !isSwipingCakeRef.current || cakeSliced || isKnifeCutting) return;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const deltaY = clientY - swipeStartYRef.current;
    const progress = Math.max(0.1, Math.min(1, deltaY / 130));
    setSliceProgress(progress);

    if (progress >= 0.7) {
      isSwipingCakeRef.current = false;
      completeCakeSlice();
    }
  };

  const onCakePointerUp = (e) => {
    if (!allCandlesBlown || !isSwipingCakeRef.current || cakeSliced || isKnifeCutting) return;
    isSwipingCakeRef.current = false;
    const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
    if (Math.abs(clientY - swipeStartYRef.current) < 14 || sliceProgress > 0.4) {
      completeCakeSlice();
    } else {
      setSliceProgress(0);
    }
  };

  // Keyboard Navigation (Esc closes Lightbox/Admin; ArrowLeft/ArrowRight moves slides when idle)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.key === "Escape") {
        if (zoomedPolaroid !== null) setZoomedPolaroid(null);
        else if (isAdminOpen) setIsAdminOpen(false);
        return;
      }
      if (isAdminOpen || zoomedPolaroid !== null) return;
      if (e.key === "ArrowRight") {
        const next = getNextStep(currentStep);
        if (next !== currentStep) goToStep(next);
      } else if (e.key === "ArrowLeft") {
        const prev = getPrevStep(currentStep);
        if (prev !== currentStep) goToStep(prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentStep, isAdminOpen, zoomedPolaroid, getNextStep, getPrevStep, goToStep]);

  // Shake Phone to Burst Confetti (Mobile Accelerometer)
  useEffect(() => {
    if (!studioConfig.shakeConfetti) return;
    let lastShake = 0;
    const onMotion = (e) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const force = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
      const now = Date.now();
      if (force > 34 && now - lastShake > 1600) {
        lastShake = now;
        musicBoxRef.current?.playSparkleChime();
        launchConfetti(32, false);
      }
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, [launchConfetti, studioConfig.shakeConfetti]);

  const handleMakeWish = useCallback(() => {
    if (!wishMade) {
      setWishMade(true);
      if (musicBoxRef.current) musicBoxRef.current.playSparkleChime();

      const stars = [];
      for (let i = 0; i < 14; i++) {
        stars.push({
          id: i,
          left: `${18 + Math.random() * 64}%`,
          bottom: `${32 + Math.random() * 20}%`,
          duration: `${1.4 + Math.random() * 0.9}s`,
          delay: `${Math.random() * 0.35}s`
        });
      }
      setWishStars(stars);

      setTimeout(() => {
        goToStep(getNextStep(5));
      }, 2300);
    } else {
      goToStep(getNextStep(5));
    }
  }, [wishMade, goToStep, getNextStep]);

  const handleReplay = () => {
    setCakeSliced(false);
    setCandlesBlown([false, false, false]);
    setWishMade(false);
    setEnvelopeOpened(false);
    setBulbLit(false);
    setIsKnifeCutting(false);
    setKnifeRevealed(false);
    setWishStars([]);
    setSliceProgress(0);
    setZoomedPolaroid(null);
    confettiParticles.current = [];
    goToStep(1);
  };

  const handleApplyAdminChanges = () => {
    setRecipientName(inputRecipient.trim() || "Aarav");
    setSenderName(inputSender.trim() || "Riya");
    setBirthdayDate(inputDate.trim() || "28 September");
    setGiftVoucherText(inputGiftVoucher.trim() || "1 Free Coffee Date & Movie Night ☕🎬");
    setCountdownTarget(inputCountdown);
    setCountdownUnlocked(false);
    setCakeTopperText(inputCakeTopper.trim());
    const cleanedPin = inputAdminPin.replace(/\D/g, "").slice(0, 4);
    setAdminPin(cleanedPin);
    setInputAdminPin(cleanedPin);
    const paragraphs = inputLetter
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (paragraphs.length > 0) {
      setLetterContent(paragraphs);
    }
    if (customAudioUrl && customAudioRef.current) {
      if (musicBoxRef.current) musicBoxRef.current.stop();
      setIsAudioPreviewing(false);
      customAudioRef.current.currentTime = trimStart;
      customAudioRef.current
        .play()
        .then(() => setIsPlayingMusic(true))
        .catch(() => {});
    }
  };

  const buildSnapshot = () => ({
    recipientName: inputRecipient.trim() || recipientName,
    senderName: inputSender.trim() || senderName,
    birthdayDate: inputDate.trim() || birthdayDate,
    currentTheme,
    selectedMelody,
    selectedTeddyImg,
    selectedFinaleTeddyImg,
    giftVoucherText: inputGiftVoucher.trim() || giftVoucherText,
    countdownTarget: inputCountdown,
    adminPin: inputAdminPin.replace(/\D/g, "").slice(0, 4),
    cakeFlavor,
    cakeTopperText: inputCakeTopper.trim(),
    fontMood,
    skipMemoriesSlide,
    customShareHost,
    letterContent: inputLetter.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
    polaroidPhotos: polaroidPhotos.map((p) => ({
      ...p,
      customSrc: p.customSrc && !String(p.customSrc).startsWith("blob:") ? p.customSrc : null
    }))
  });

  const applySnapshot = (d) => {
    if (d.recipientName) { setRecipientName(d.recipientName); setInputRecipient(d.recipientName); }
    if (d.senderName) { setSenderName(d.senderName); setInputSender(d.senderName); }
    if (d.birthdayDate) { setBirthdayDate(d.birthdayDate); setInputDate(d.birthdayDate); }
    if (d.currentTheme) setCurrentTheme(d.currentTheme);
    if (d.selectedMelody) setSelectedMelody(d.selectedMelody);
    if (d.selectedTeddyImg) setSelectedTeddyImg(d.selectedTeddyImg);
    if (d.selectedFinaleTeddyImg) setSelectedFinaleTeddyImg(d.selectedFinaleTeddyImg);
    if (d.giftVoucherText) { setGiftVoucherText(d.giftVoucherText); setInputGiftVoucher(d.giftVoucherText); }
    if (d.countdownTarget !== undefined) { setCountdownTarget(d.countdownTarget); setInputCountdown(d.countdownTarget); }
    if (d.adminPin !== undefined) { setAdminPin(d.adminPin); setInputAdminPin(d.adminPin); }
    if (d.cakeFlavor) setCakeFlavor(d.cakeFlavor);
    if (d.cakeTopperText !== undefined) { setCakeTopperText(d.cakeTopperText); setInputCakeTopper(d.cakeTopperText); }
    if (d.fontMood) setFontMood(d.fontMood);
    if (d.skipMemoriesSlide !== undefined) setSkipMemoriesSlide(Boolean(d.skipMemoriesSlide));
    if (d.customShareHost !== undefined) setCustomShareHost(d.customShareHost);
    if (Array.isArray(d.letterContent) && d.letterContent.length > 0) {
      setLetterContent(d.letterContent);
      setInputLetter(d.letterContent.join("\n\n"));
    }
    if (Array.isArray(d.polaroidPhotos) && d.polaroidPhotos.length >= 2) {
      setPolaroidPhotos(
        d.polaroidPhotos.map((p) => ({
          ...p,
          customSrc: p.customSrc && !String(p.customSrc).startsWith("blob:") ? p.customSrc : null,
          cropPos: p.cropPos || "center"
        }))
      );
    }
  };

  const handleSaveProfile = (profileName) => {
    const cleanName = (profileName || "").trim() || `${inputRecipient || "Wish"} Profile`;
    const newId = `prof_${Date.now()}`;
    const next = [...profiles, { id: newId, name: cleanName, data: buildSnapshot() }];
    setProfiles(next);
    setActiveProfileId(newId);
    try {
      localStorage.setItem("birthday_wish_profiles_v1", JSON.stringify(next));
    } catch {}
  };

  const handleSwitchProfile = (id) => {
    setActiveProfileId(id);
    const found = profiles.find((p) => p.id === id);
    if (found?.data) applySnapshot(found.data);
  };

  const handleDeleteProfile = (id) => {
    const next = profiles.filter((p) => p.id !== id);
    setProfiles(next);
    if (activeProfileId === id) setActiveProfileId("current");
    try {
      localStorage.setItem("birthday_wish_profiles_v1", JSON.stringify(next));
    } catch {}
  };

  const handleExportProjectJson = () => {
    const data = buildSnapshot();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `dilse-wish-${(data.recipientName || "gift").toLowerCase().replace(/\s+/g, "-")}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportProjectJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        applySnapshot(parsed);
      } catch {
        console.warn("Invalid JSON backup file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleEnterGuestPreview = () => {
    handleApplyAdminChanges();
    setIsAdminOpen(false);
    setIsGuestPreview(true);
    handleReplay();
  };

  const handleResetDraft = () => {
    try {
      localStorage.removeItem("birthday_wish_draft_v1");
    } catch {}
    clearPolaroidPhotos();
    setRecipientName("Aarav");
    setInputRecipient("Aarav");
    setSenderName("Riya");
    setInputSender("Riya");
    setBirthdayDate("28 September");
    setInputDate("28 September");
    setCurrentTheme("theme-pastel-pink");
    setSelectedMelody("classic");
    setSelectedTeddyImg("/teddy-gift1.webp");
    setSelectedFinaleTeddyImg("/ballon teady1.webp");
    setLetterContent(DEFAULT_LETTER);
    setInputLetter(DEFAULT_LETTER.join("\n\n"));
    setGiftVoucherText("1 Free Coffee Date & Movie Night ☕🎬");
    setInputGiftVoucher("1 Free Coffee Date & Movie Night ☕🎬");
    setCountdownTarget("");
    setInputCountdown("");
    setCountdownUnlocked(false);
    setAdminPin("");
    setInputAdminPin("");
    setCakeFlavor("strawberry");
    setCakeTopperText("");
    setInputCakeTopper("");
    setFontMood("serif");
    setSkipMemoriesSlide(false);
    setPolaroidPhotos([
      { customSrc: null, caption: "that sunny picnic", bg: "#fdf2d6", rot: "-rotate-3", cropPos: "center" },
      { customSrc: null, caption: "counting stars", bg: "#221e38", rot: "rotate-3", cropPos: "center" },
      { customSrc: null, caption: "the great baking disaster", bg: "#fceae8", rot: "-rotate-2", cropPos: "center" },
      { customSrc: null, caption: "top of the world", bg: "#f5e1f7", rot: "rotate-2", cropPos: "center" }
    ]);
  };

  const shareableLink = getShareUrl();
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(shareableLink)}&bgcolor=ffffff&color=38282e&margin=2`;

  const formattedInviteMsg = useMemo(() => {
    const tpl =
      inviteTone === "custom" && customInviteMsg.trim()
        ? customInviteMsg
        : INVITE_MESSAGE_TEMPLATES.find((t) => t.id === inviteTone)?.text ||
          INVITE_MESSAGE_TEMPLATES[0].text;
    const replaced = tpl
      .replace(/\{name\}/gi, recipientName)
      .replace(/\{sender\}/gi, senderName)
      .replace(/\{link\}/gi, shareableLink)
      .replace(/\{qr\}/gi, qrCodeUrl);
    return replaced.includes(shareableLink) ? replaced : `${replaced}\n${shareableLink}`;
  }, [inviteTone, customInviteMsg, recipientName, senderName, shareableLink, qrCodeUrl]);

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareableLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleShareWhatsApp = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(formattedInviteMsg)}`;
    window.open(url, "_blank");
  };

  const fontMoodClass = FONT_MOODS.find((f) => f.id === fontMood)?.cssClass || "";
  const activeWishFontColor =
    STUDIO_FONT_COLORS.find((c) => c.id === studioFontColor)?.ink || "";
  const applyWishInk =
    studioFontColor !== "plum" &&
    currentStep !== 2 &&
    currentTheme !== "theme-midnight-starlight";

  return (
    <div className="relative flex flex-col items-center justify-between min-h-[100dvh] overflow-x-hidden">
      {/* Hidden Custom Audio Player */}
      {customAudioUrl && (
        <audio
          ref={customAudioRef}
          src={customAudioUrl}
          preload="auto"
          onLoadedMetadata={(e) => {
            if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
              setAudioDuration(Math.floor(e.currentTarget.duration));
            }
          }}
          onEnded={() => {
            setIsPlayingMusic(false);
            setIsAudioPreviewing(false);
          }}
        />
      )}

      {/* Light Flood Overlay */}
      <div className={`light-flood fixed inset-0 z-50 ${lightsFlooding ? "flooding" : ""}`} />

      {/* Full-Screen Warm Ambient Bulb Spotlight Wash (Slide 2) */}
      {currentStep === 2 && (
        <div
          className={`fixed inset-0 pointer-events-none transition-opacity duration-700 z-10 ${
            bulbLit ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "radial-gradient(circle at 38% 18%, rgba(254, 240, 138, 0.34) 0%, rgba(251, 191, 36, 0.14) 28%, rgba(251, 191, 36, 0) 62%)"
          }}
        />
      )}

      {/* Confetti Canvas */}
      <canvas ref={confettiCanvasRef} className="fixed inset-0 pointer-events-none z-40" />

      {/* Global Magic Cursor Sparkle Canvas */}
      {studioConfig.cursorSparkles && <CursorSparkles />}

      {/* Finale Floating Balloons */}
      {currentStep === 8 && (
        <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="absolute bottom-0 w-20 sm:w-28 opacity-90"
              style={{
                left: `${8 + i * 13}%`,
                animation: `floatBalloonUp ${7 + (i % 4) * 1.8}s linear ${(i % 5) * 0.9}s infinite`
              }}
            >
              <Image
                src="/ballon1.webp"
                alt="Floating Birthday Balloon"
                width={120}
                height={200}
                className="w-full h-auto drop-shadow-md select-none"
                priority
              />
            </div>
          ))}
        </div>
      )}

      {/* FULL SCREEN PANORAMIC NIGHT SKY FOR SLIDE 2 */}
      {currentStep === 2 && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute top-6 right-[-2%] sm:right-[5%] w-60 sm:w-88 opacity-60 animate-night-cloud-1 drop-shadow-md">
            <Image src="/cloud1.webp" alt="Night Cloud" width={350} height={210} className="w-full h-auto select-none brightness-90 contrast-125" priority />
          </div>
          <div className="absolute top-2 left-[-4%] sm:left-[2%] w-64 sm:w-96 opacity-45 animate-night-cloud-2">
            <Image src="/cloud1.webp" alt="Night Cloud" width={380} height={230} className="w-full h-auto select-none brightness-75 opacity-80" priority />
          </div>
          <div className="absolute top-[38%] left-[-6%] sm:left-[1%] w-56 sm:w-80 opacity-35 animate-night-cloud-1">
            <Image src="/cloud1.webp" alt="Night Cloud" width={320} height={190} className="w-full h-auto select-none brightness-75" />
          </div>
          <div className="absolute bottom-8 right-[-3%] sm:right-[3%] w-68 sm:w-96 opacity-40 animate-night-cloud-2">
            <Image src="/cloud1.webp" alt="Night Cloud" width={400} height={240} className="w-full h-auto select-none brightness-75 opacity-80" />
          </div>
          <div className="hidden sm:block absolute bottom-4 left-[18%] w-56 opacity-30 animate-night-cloud-1">
            <Image src="/cloud1.webp" alt="Night Cloud" width={350} height={210} className="w-full h-auto select-none brightness-75" />
          </div>

          <div className="absolute top-[14%] left-[5%] sm:left-[10%] w-9 h-9 animate-star-twinkle-real drop-shadow-[0_0_12px_rgba(253,224,71,0.65)]">
            <Image src="/yellow-star1.webp" alt="Yellow Star" width={42} height={42} className="w-full h-auto select-none" />
          </div>
          <div className="absolute top-[20%] right-[6%] sm:right-[12%] w-8 h-8 animate-star-twinkle-real drop-shadow-[0_0_10px_rgba(147,197,253,0.6)]" style={{ animationDelay: "1.4s" }}>
            <Image src="/blue-star1.webp" alt="Blue Star" width={38} height={38} className="w-full h-auto select-none" />
          </div>
          <div className="absolute bottom-[24%] left-[6%] sm:left-[14%] w-8 h-8 animate-star-twinkle-real drop-shadow-[0_0_10px_rgba(253,224,71,0.55)]" style={{ animationDelay: "2.2s" }}>
            <Image src="/yellow-star1.webp" alt="Yellow Star" width={36} height={36} className="w-full h-auto select-none" />
          </div>
          <div className="absolute bottom-[20%] right-[6%] sm:right-[14%] w-8 h-8 animate-star-twinkle-real drop-shadow-[0_0_10px_rgba(147,197,253,0.55)]" style={{ animationDelay: "1.8s" }}>
            <Image src="/blue-star1.webp" alt="Blue Star" width={36} height={36} className="w-full h-auto select-none" />
          </div>

          {[
            { top: "6%", left: "6%", size: "text-xs", delay: "0.2s" },
            { top: "12%", left: "20%", size: "text-sm", delay: "1.1s" },
            { top: "8%", left: "45%", size: "text-xs", delay: "2.4s" },
            { top: "10%", right: "30%", size: "text-sm", delay: "0.7s" },
            { top: "5%", right: "14%", size: "text-xs", delay: "1.9s" },
            { top: "25%", left: "4%", size: "text-sm", delay: "0.4s" },
            { top: "34%", left: "16%", size: "text-xs", delay: "1.7s" },
            { top: "30%", right: "5%", size: "text-sm", delay: "0.9s" },
            { top: "45%", right: "18%", size: "text-xs", delay: "2.1s" },
            { top: "55%", left: "8%", size: "text-xs", delay: "1.3s" },
            { top: "62%", right: "8%", size: "text-sm", delay: "0.5s" },
            { top: "78%", left: "25%", size: "text-xs", delay: "2.8s" },
            { top: "85%", right: "22%", size: "text-sm", delay: "1.6s" },
            { top: "88%", left: "48%", size: "text-xs", delay: "0.8s" }
          ].map((star, idx) => (
            <span
              key={idx}
              className={`absolute text-amber-200/90 ${star.size} pointer-events-none select-none animate-star-twinkle-real`}
              style={{
                top: star.top,
                left: star.left,
                right: star.right,
                animationDelay: star.delay
              }}
            >
              ✦
            </span>
          ))}
        </div>
      )}

      {/* FULL SCREEN ROOM FLOOR BACKDROP FOR SLIDE 3 */}
      {currentStep === 3 && (
        <div className="fixed bottom-0 inset-x-0 h-[20vh] min-h-[110px] max-h-[160px] bg-gradient-to-b from-[#fcd3ca] via-[#fbc5ba] to-[#f9b5a8] border-t-[3px] border-white shadow-[0_-3px_14px_rgba(235,160,170,0.22)] pointer-events-none z-0">
          <div className="absolute inset-x-1/4 top-0 h-full bg-radial from-white/35 via-white/10 to-transparent pointer-events-none" />
        </div>
      )}

      {/* FULL SCREEN DREAMY WISH ATMOSPHERE FOR SLIDE 5 */}
      {currentStep === 5 && (
        <div
          className={`fixed inset-0 pointer-events-none z-0 overflow-hidden animate-backdrop-fade transition-opacity duration-300 ${
            isScreenExiting ? "opacity-0" : "opacity-100"
          }`}
          style={{
            background: "var(--theme-wish-bg, radial-gradient(ellipse at 70% 42%, #fffbeb 0%, #fff0f5 38%, #fce7f3 70%, #f3e8ff 100%))"
          }}
        >
          <div className="absolute top-12 -left-10 w-44 sm:w-64 opacity-75 animate-float-slow">
            <Image src="/cloud1.webp" alt="Cloud" width={240} height={140} className="w-full h-auto select-none" priority />
          </div>
          <div className="absolute bottom-6 -right-10 w-48 sm:w-72 opacity-75 animate-float-slow" style={{ animationDelay: "1.4s" }}>
            <Image src="/cloud1.webp" alt="Cloud" width={260} height={150} className="w-full h-auto select-none" priority />
          </div>
          <div className="hidden sm:block absolute bottom-12 left-[6%] w-40 opacity-50 animate-float-gentle" style={{ animationDelay: "0.7s" }}>
            <Image src="/cloud1.webp" alt="Cloud" width={180} height={110} className="w-full h-auto select-none" />
          </div>

          <div className="absolute top-20 right-[4%] sm:right-[7%] w-16 sm:w-20 opacity-80 animate-balloon-drift">
            <Image src="/ballon1.webp" alt="Balloon" width={90} height={140} className="w-full h-auto drop-shadow-md select-none" />
          </div>
          <div className="hidden md:block absolute bottom-20 left-[3%] w-14 opacity-70 animate-balloon-drift" style={{ animationDelay: "1.6s" }}>
            <Image src="/ballon1.webp" alt="Balloon" width={80} height={120} className="w-full h-auto drop-shadow-md select-none" />
          </div>

          <div className="absolute top-[16%] left-[18%] w-9 h-9 animate-twinkle drop-shadow-sm">
            <Image src="/yellow-star1.webp" alt="Yellow Star" width={36} height={36} className="w-full h-auto select-none" />
          </div>
          <div className="absolute top-[24%] right-[24%] w-7 h-7 animate-twinkle opacity-85" style={{ animationDelay: "0.9s" }}>
            <Image src="/blue-star1.webp" alt="Blue Star" width={30} height={30} className="w-full h-auto select-none" />
          </div>
          <div className="absolute bottom-[22%] left-[38%] w-8 h-8 animate-float-gentle opacity-85" style={{ animationDelay: "0.5s" }}>
            <Image src="/heart1.webp" alt="Heart" width={32} height={32} className="w-full h-auto select-none" />
          </div>
          <div className="absolute bottom-[16%] right-[32%] w-8 h-8 animate-twinkle opacity-85" style={{ animationDelay: "1.3s" }}>
            <Image src="/yellow-star1.webp" alt="Star" width={32} height={32} className="w-full h-auto select-none" />
          </div>

          {[
            { top: "14%", left: "42%", delay: "0s" },
            { top: "30%", left: "8%", delay: "0.7s" },
            { top: "44%", right: "14%", delay: "1.2s" },
            { top: "72%", left: "16%", delay: "0.4s" },
            { top: "78%", right: "12%", delay: "1.6s" },
            { top: "18%", right: "38%", delay: "1.9s" }
          ].map((star, idx) => (
            <span
              key={idx}
              className="absolute text-amber-400/75 text-sm sm:text-base animate-twinkle select-none"
              style={{ top: star.top, left: star.left, right: star.right, animationDelay: star.delay }}
            >
              ✦
            </span>
          ))}
        </div>
      )}

      {/* Ambient Clouds, Stars & Hearts */}
      {currentStep !== 2 && currentStep !== 3 && currentStep !== 5 && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden transition-opacity duration-700">
          <div className="absolute top-10 -left-6 w-36 sm:w-48 opacity-80 animate-float-slow">
            <Image src="/cloud1.webp" alt="Cloud" width={180} height={110} className="w-full h-auto select-none" priority />
          </div>
          <div className="absolute bottom-8 -right-8 w-44 sm:w-56 opacity-80 animate-float-slow" style={{ animationDelay: "1.5s" }}>
            <Image src="/cloud1.webp" alt="Cloud" width={220} height={130} className="w-full h-auto select-none" priority />
          </div>
          <div className="absolute top-16 right-6 w-11 h-11 animate-float-gentle drop-shadow-sm">
            <Image src="/yellow-star1.webp" alt="Star" width={48} height={48} className="w-full h-auto select-none" />
          </div>
          <div className="absolute bottom-20 left-6 w-10 h-10 animate-float-gentle opacity-90" style={{ animationDelay: "0.9s" }}>
            <Image src="/heart1.webp" alt="Heart" width={40} height={40} className="w-full h-auto select-none" />
          </div>
          <div className="absolute top-36 left-8 w-7 h-7 opacity-85 animate-twinkle">
            <Image src="/blue-star1.webp" alt="Blue Star" width={32} height={32} className="w-full h-auto select-none" />
          </div>
          <div className="absolute bottom-36 right-10 w-7 h-7 opacity-85 animate-twinkle" style={{ animationDelay: "1.2s" }}>
            <Image src="/yellow-star1.webp" alt="Yellow Star" width={32} height={32} className="w-full h-auto select-none" />
          </div>
        </div>
      )}

      {/* HEADER NAV */}
      <header className={`w-full ${currentStep === 3 || currentStep === 5 ? "max-w-6xl 2xl:max-w-7xl" : "max-w-md"} px-4 pt-4 pb-2 flex items-center justify-between z-30 relative transition-all duration-300`}>
        <div className="flex items-center gap-1.5" aria-label="Surprise progress">
          {studioConfig.showProgressBar && (
            <>
              {[1, 2, 3, 4, 5, 6, 7].map((dotIndex) => {
                const activeDot = Math.min(currentStep, 7);
                const isDark = currentStep === 2;
                let dotClasses = "h-1.5 rounded-full transition-all duration-300 cursor-default ";
                if (dotIndex === activeDot) {
                  dotClasses += isDark ? "w-6 bg-[#f6cf76]" : "w-6 bg-[#e56b81]";
                } else if (dotIndex < activeDot) {
                  dotClasses += isDark ? "w-1.5 bg-[#f6cf76]/50" : "w-1.5 bg-[#e56b81]/50";
                } else {
                  dotClasses += isDark ? "w-1.5 bg-white/25" : "w-1.5 bg-[#d9c3c9]";
                }
                return <span key={dotIndex} aria-label={`Step ${dotIndex}`} className={dotClasses} />;
              })}
              <span
                className={`hidden sm:inline-block ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide ${
                  currentStep === 2
                    ? "bg-white/10 text-amber-200 border border-amber-300/30"
                    : "bg-white/80 text-[#7c676e] border border-pink-200/70"
                }`}
              >
                {SLIDE_LIST[currentStep - 1]?.icon} {currentStep}/8
              </span>
            </>
          )}
        </div>

        {(currentStep === 3 || currentStep === 5) && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 border border-pink-200/70 shadow-xs text-[11px] font-medium text-[#7c676e] backdrop-blur-xs select-none">
            <span className="text-[#e56b81]">♥</span>
            <span>Made with DilSeCraft · preview</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          {!isSharedGiftView && !isGuestPreview && (
            <button
              onClick={() => {
                if (adminPin && adminPin.length === 4) {
                  setPinAttempt("");
                  setPinError(false);
                  setIsPinPromptOpen(true);
                } else {
                  setIsAdminOpen(true);
                }
              }}
              title="Open Admin Control Panel"
              className="px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-all bg-white/90 hover:bg-white text-[#d9526b] border border-pink-300/80 shadow-md backdrop-blur-sm cursor-pointer hover:scale-105 active:scale-95"
            >
              <span className="text-sm">{adminPin && adminPin.length === 4 ? "🔒" : "⚙️"}</span>
              <span>Admin</span>
            </button>
          )}

          {studioConfig.showAmbientBtn && (
            <button
              onClick={() => {
                const order = ["none", "rain", "fire"];
                const next = order[(order.indexOf(ambientMode) + 1) % order.length];
                setAmbientMode(next);
                musicBoxRef.current?.setAmbientMode(next);
              }}
              title="Toggle Cozy Ambient Soundscape (Rain / Fireplace)"
              className={`px-2 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition-all border shadow-sm backdrop-blur-sm cursor-pointer ${
                ambientMode === "none"
                  ? "bg-white/75 hover:bg-white text-[#7c676e] border-pink-200/70"
                  : "bg-amber-50 text-amber-900 border-amber-300"
              }`}
            >
              <span>{ambientMode === "rain" ? "🌧️" : ambientMode === "fire" ? "🔥" : "🎧"}</span>
              <span className="hidden sm:inline">
                {ambientMode === "rain" ? "Rain" : ambientMode === "fire" ? "Cozy" : "Ambience"}
              </span>
            </button>
          )}

          <button
            onClick={toggleMusic}
            aria-label="Toggle Background Music"
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all bg-white/85 hover:bg-white text-[#574147] border border-pink-200/80 shadow-sm backdrop-blur-sm cursor-pointer"
          >
            <span className="flex items-end gap-[2px] h-3">
              <span className="w-[2px] bg-[#e56b81] rounded-full h-1.5" style={{ animation: isPlayingMusic ? "eqBar 0.7s ease-in-out 0s infinite" : "none" }} />
              <span className="w-[2px] bg-[#e56b81] rounded-full h-2.5" style={{ animation: isPlayingMusic ? "eqBar 0.7s ease-in-out 0.2s infinite" : "none" }} />
              <span className="w-[2px] bg-[#e56b81] rounded-full h-1" style={{ animation: isPlayingMusic ? "eqBar 0.7s ease-in-out 0.4s infinite" : "none" }} />
            </span>
            <span>{isPlayingMusic ? "Playing" : "♪ Music"}</span>
            {isPlayingMusic ? (
              <svg className="w-3.5 h-3.5 text-[#574147]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5 text-[#9a848a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <line x1="23" y1="9" x2="17" y2="15"></line>
                <line x1="17" y1="9" x2="23" y2="15"></line>
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main
        onTouchStart={(e) => {
          if (isAdminOpen || zoomedPolaroid !== null || currentStep === 4 || currentStep === 8) return;
          const t = e.touches?.[0];
          if (t) touchNavStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          const start = touchNavStartRef.current;
          touchNavStartRef.current = null;
          if (!start || isAdminOpen || zoomedPolaroid !== null || currentStep === 4 || currentStep === 8) return;
          const t = e.changedTouches?.[0];
          if (!t) return;
          const dx = t.clientX - start.x;
          const dy = t.clientY - start.y;
          if (Math.abs(dx) > 72 && Math.abs(dy) < 48) {
            if (dx < 0) {
              const next = getNextStep(currentStep);
              if (next !== currentStep) goToStep(next);
            } else {
              const prev = getPrevStep(currentStep);
              if (prev !== currentStep) goToStep(prev);
            }
          }
        }}
        className={[
          "w-full",
          currentStep === 3 || currentStep === 5 ? "max-w-6xl 2xl:max-w-7xl" : "max-w-md",
          "flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pb-6 pt-1 z-20 relative transition-all duration-300",
          fontMoodClass,
          applyWishInk ? "wish-custom-ink" : ""
        ]
          .filter(Boolean)
          .join(" ")}
        style={applyWishInk && activeWishFontColor ? { "--wish-ink": activeWishFontColor } : undefined}
      >
        {countdownTarget && !countdownUnlocked && nowTimestamp > 0 && new Date(countdownTarget).getTime() > nowTimestamp && !isAdminOpen ? (
          <CountdownGate
            targetIso={countdownTarget}
            recipientName={recipientName}
            onUnlock={() => setCountdownUnlocked(true)}
          />
        ) : (
          <>
            {currentStep === 1 && (
          <Screen1Envelope
            recipientName={recipientName}
            senderName={senderName}
            birthdayDate={birthdayDate}
            envelopeOpened={envelopeOpened}
            studioConfig={studioConfig}
            onOpenEnvelope={handleOpenEnvelope}
            isExiting={isScreenExiting}
          />
        )}

        {currentStep === 2 && (
          <Screen2DarkRoom
            recipientName={recipientName}
            bulbLit={bulbLit}
            studioConfig={studioConfig}
            onTurnOnLights={handleTurnOnLights}
            isExiting={isScreenExiting}
          />
        )}

        {currentStep === 3 && (
          <Screen3PartyRoom
            recipientName={recipientName}
            birthdayDate={birthdayDate}
            selectedTeddyImg={selectedTeddyImg}
            beatTick={beatTick}
            studioConfig={studioConfig}
            onGiftPop={() => launchConfetti(35, false)}
            onBalloonPop={() => {
              musicBoxRef.current?.playPopSound();
              launchConfetti(18, false);
            }}
            onSaveSelfieToPolaroid={handleSaveSelfieToPolaroid}
            onNext={() => goToStep(getNextStep(3))}
            isExiting={isScreenExiting}
          />
        )}

        {currentStep === 4 && (
          <Screen4CakeCutting
            cakeSliced={cakeSliced}
            isKnifeCutting={isKnifeCutting}
            allCandlesBlown={allCandlesBlown}
            candlesBlown={candlesBlown}
            knifeRevealed={knifeRevealed}
            sliceProgress={sliceProgress}
            cakeFlavor={cakeFlavor}
            cakeTopperText={cakeTopperText}
            studioConfig={studioConfig}
            isExiting={isScreenExiting}
            onPointerDown={onCakePointerDown}
            onPointerMove={onCakePointerMove}
            onPointerUp={onCakePointerUp}
            onBlowCandle={handleBlowCandle}
            onBlowAllCandles={handleBlowAllCandles}
            onCompleteSlice={completeCakeSlice}
            onNext={() => goToStep(getNextStep(4))}
          />
        )}

        {currentStep === 5 && (
          <Screen5MakeWish
            recipientName={recipientName}
            wishMade={wishMade}
            wishStars={wishStars}
            studioConfig={studioConfig}
            onMakeWish={handleMakeWish}
            isExiting={isScreenExiting}
          />
        )}

        {currentStep === 6 && (
          <Screen6Memories
            polaroidPhotos={polaroidPhotos}
            selectedTeddyImg={selectedTeddyImg}
            selectedFinaleTeddyImg={selectedFinaleTeddyImg}
            zoomedPolaroid={zoomedPolaroid}
            studioConfig={studioConfig}
            canEditPhotos={isAdminOpen}
            onToggleZoom={setZoomedPolaroid}
            onPolaroidUpload={handlePolaroidUpload}
            onNext={() => goToStep(getNextStep(6))}
            isExiting={isScreenExiting}
          />
        )}

        {currentStep === 7 && (
          <Screen7Letter
            birthdayDate={birthdayDate}
            recipientName={recipientName}
            senderName={senderName}
            letterContent={letterContent}
            voiceNoteUrl={voiceNoteUrl}
            studioConfig={studioConfig}
            onVoicePlayChange={handleVoicePlayChange}
            onNext={() => goToStep(getNextStep(7))}
            isExiting={isScreenExiting}
          />
        )}

        {currentStep === 8 && (
          <Screen8Finale
            selectedFinaleTeddyImg={selectedFinaleTeddyImg}
            selectedTeddyImg={selectedTeddyImg}
            polaroidPhotos={polaroidPhotos}
            recipientName={recipientName}
            senderName={senderName}
            birthdayDate={birthdayDate}
            letterContent={letterContent}
            giftVoucherText={giftVoucherText}
            giftType={giftType}
            studioConfig={studioConfig}
            onReplay={handleReplay}
            isExiting={isScreenExiting}
          />
        )}
          </>
        )}
      </main>

      {/* ADMIN CONTROL SIDEBAR */}
      <AdminStudio
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        currentStep={currentStep}
        onGoToStep={(step) => goToStep(step)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        inputRecipient={inputRecipient}
        setInputRecipient={setInputRecipient}
        inputSender={inputSender}
        setInputSender={setInputSender}
        inputDate={inputDate}
        setInputDate={setInputDate}
        inputLetter={inputLetter}
        setInputLetter={setInputLetter}
        inputGiftVoucher={inputGiftVoucher}
        setInputGiftVoucher={setInputGiftVoucher}
        giftType={giftType}
        setGiftType={setGiftType}
        hasLocalBlobMedia={
          polaroidPhotos.some((p) => p.customSrc && !p.sharedUrl && !String(p.customSrc).startsWith("/api/media")) ||
          Boolean(voiceNoteUrl) ||
          (Boolean(customAudioUrl) && !sharedAudioUrl && !String(customAudioUrl).startsWith("/api/media"))
        }
        inputCountdown={inputCountdown}
        setInputCountdown={setInputCountdown}
        voiceNoteUrl={voiceNoteUrl}
        setVoiceNoteUrl={setVoiceNoteUrl}
        handleAudioUpload={handleAudioUpload}
        customAudioUrl={customAudioUrl}
        customAudioName={customAudioName}
        setCustomAudioUrl={setCustomAudioUrl}
        sharedAudioUrl={sharedAudioUrl}
        setSharedAudioUrl={setSharedAudioUrl}
        audioUploadStatus={audioUploadStatus}
        setAudioUploadStatus={setAudioUploadStatus}
        setCustomAudioName={setCustomAudioName}
        isAudioPreviewing={isAudioPreviewing}
        setIsAudioPreviewing={setIsAudioPreviewing}
        setIsPlayingMusic={setIsPlayingMusic}
        handleToggleAudioPreview={handleToggleAudioPreview}
        audioDuration={audioDuration}
        setAudioDuration={setAudioDuration}
        trimStart={trimStart}
        setTrimStart={setTrimStart}
        trimWindow={trimWindow}
        setTrimWindow={setTrimWindow}
        inviteTone={inviteTone}
        setInviteTone={setInviteTone}
        customInviteMsg={customInviteMsg}
        setCustomInviteMsg={setCustomInviteMsg}
        formattedInviteMsg={formattedInviteMsg}
        customAudioRef={customAudioRef}
        selectedMelody={selectedMelody}
        setSelectedMelody={setSelectedMelody}
        currentTheme={currentTheme}
        setCurrentTheme={setCurrentTheme}
        polaroidPhotos={polaroidPhotos}
        selectedTeddyImg={selectedTeddyImg}
        setSelectedTeddyImg={setSelectedTeddyImg}
        selectedFinaleTeddyImg={selectedFinaleTeddyImg}
        setSelectedFinaleTeddyImg={setSelectedFinaleTeddyImg}
        handlePolaroidUpload={handlePolaroidUpload}
        handlePolaroidCaption={handlePolaroidCaption}
        handlePolaroidCrop={handlePolaroidCrop}
        handleMovePolaroid={handleMovePolaroid}
        resetPolaroidPhoto={resetPolaroidPhoto}
        onAddPolaroid={handleAddPolaroid}
        onRemovePolaroid={handleRemovePolaroid}
        inputAdminPin={inputAdminPin}
        setInputAdminPin={setInputAdminPin}
        onResetDraft={handleResetDraft}
        cakeFlavor={cakeFlavor}
        setCakeFlavor={setCakeFlavor}
        inputCakeTopper={inputCakeTopper}
        setInputCakeTopper={setInputCakeTopper}
        fontMood={fontMood}
        setFontMood={setFontMood}
        studioFontColor={studioFontColor}
        setStudioFontColor={setStudioFontColor}
        skipMemoriesSlide={skipMemoriesSlide}
        setSkipMemoriesSlide={setSkipMemoriesSlide}
        customShareHost={customShareHost}
        setCustomShareHost={setCustomShareHost}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSaveProfile={handleSaveProfile}
        onSwitchProfile={handleSwitchProfile}
        onDeleteProfile={handleDeleteProfile}
        onExportProjectJson={handleExportProjectJson}
        onImportProjectJson={handleImportProjectJson}
        onEnterGuestPreview={handleEnterGuestPreview}
        shareableLink={shareableLink}
        handleCopyLink={handleCopyLink}
        copiedLink={copiedLink}
        handleShareWhatsApp={handleShareWhatsApp}
        qrCodeUrl={qrCodeUrl}
        studioConfig={studioConfig}
        setStudioConfig={setStudioConfig}
        recipientName={recipientName}
        onApplyChanges={handleApplyAdminChanges}
      />

      {/* FLOATING EXIT GUEST PREVIEW PILL */}
      {isGuestPreview && (
        <button
          type="button"
          onClick={() => {
            setIsGuestPreview(false);
            setIsAdminOpen(true);
          }}
          className="fixed bottom-4 right-4 z-50 px-4 py-2 rounded-full bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-bold shadow-xl border border-white/20 backdrop-blur-sm flex items-center gap-2 cursor-pointer transition-all hover:scale-105"
        >
          <span>👁️</span>
          <span>Exit Guest Preview</span>
        </button>
      )}

      {/* ADMIN PIN LOCK PROMPT MODAL */}
      {isPinPromptOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
          onClick={() => setIsPinPromptOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pinAttempt === adminPin) {
                setIsPinPromptOpen(false);
                setIsAdminOpen(true);
              } else {
                setPinError(true);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs bg-[#fffafc] rounded-2xl border border-pink-200 shadow-2xl p-5 space-y-3 text-center"
          >
            <div className="text-2xl">🔒</div>
            <h3 className="text-sm font-bold text-[#38282e]">Admin Studio Locked</h3>
            <p className="text-[11px] text-[#7c676e]">Enter your 4-digit PIN to open Admin controls</p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              autoFocus
              value={pinAttempt}
              onChange={(e) => {
                setPinAttempt(e.target.value.replace(/\D/g, "").slice(0, 4));
                setPinError(false);
              }}
              placeholder="••••"
              className="w-full text-center tracking-[0.6em] text-lg font-bold px-3 py-2 rounded-xl border border-pink-200 bg-white text-[#38282e] focus:outline-none focus:border-[#e56b81]"
            />
            {pinError && (
              <p className="text-[11px] font-semibold text-rose-500">Incorrect PIN. Try again.</p>
            )}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsPinPromptOpen(false)}
                className="flex-1 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-[#574147] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-[#e56b81] hover:bg-[#d9526b] text-white text-xs font-semibold cursor-pointer shadow-xs"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
