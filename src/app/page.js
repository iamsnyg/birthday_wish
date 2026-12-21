"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";

// Available Melodies for Music Box
const MELODIES = {
  classic: {
    name: "Classic Birthday",
    notes: [
      { f: 261.63, d: 0.35 }, { f: 261.63, d: 0.25 }, { f: 293.66, d: 0.6 }, { f: 261.63, d: 0.6 }, { f: 349.23, d: 0.6 }, { f: 329.63, d: 1.0 },
      { f: 261.63, d: 0.35 }, { f: 261.63, d: 0.25 }, { f: 293.66, d: 0.6 }, { f: 261.63, d: 0.6 }, { f: 392.00, d: 0.6 }, { f: 349.23, d: 1.0 },
      { f: 261.63, d: 0.35 }, { f: 261.63, d: 0.25 }, { f: 523.25, d: 0.6 }, { f: 440.00, d: 0.6 }, { f: 349.23, d: 0.5 }, { f: 329.63, d: 0.5 }, { f: 293.66, d: 0.9 },
      { f: 466.16, d: 0.35 }, { f: 466.16, d: 0.25 }, { f: 440.00, d: 0.6 }, { f: 349.23, d: 0.6 }, { f: 392.00, d: 0.6 }, { f: 349.23, d: 1.1 }
    ]
  },
  lullaby: {
    name: "Gentle Lullaby (Twinkle)",
    notes: [
      { f: 261.63, d: 0.5 }, { f: 261.63, d: 0.5 }, { f: 392.00, d: 0.5 }, { f: 392.00, d: 0.5 }, { f: 440.00, d: 0.5 }, { f: 440.00, d: 0.5 }, { f: 392.00, d: 1.0 },
      { f: 349.23, d: 0.5 }, { f: 349.23, d: 0.5 }, { f: 329.63, d: 0.5 }, { f: 329.63, d: 0.5 }, { f: 293.66, d: 0.5 }, { f: 293.66, d: 0.5 }, { f: 261.63, d: 1.0 },
      { f: 392.00, d: 0.5 }, { f: 392.00, d: 0.5 }, { f: 349.23, d: 0.5 }, { f: 349.23, d: 0.5 }, { f: 329.63, d: 0.5 }, { f: 329.63, d: 0.5 }, { f: 293.66, d: 1.0 }
    ]
  },
  joyful: {
    name: "Joyful Ode",
    notes: [
      { f: 329.63, d: 0.4 }, { f: 329.63, d: 0.4 }, { f: 349.23, d: 0.4 }, { f: 392.00, d: 0.4 }, { f: 392.00, d: 0.4 }, { f: 349.23, d: 0.4 }, { f: 329.63, d: 0.4 }, { f: 293.66, d: 0.4 },
      { f: 261.63, d: 0.4 }, { f: 261.63, d: 0.4 }, { f: 293.66, d: 0.4 }, { f: 329.63, d: 0.4 }, { f: 329.63, d: 0.6 }, { f: 293.66, d: 0.2 }, { f: 293.66, d: 0.8 }
    ]
  }
};

// Available Themes
const THEMES = [
  { id: "theme-pastel-pink", name: "🌸 Pastel Blush", bg: "#fce8eb", primary: "#e56b81" },
  { id: "theme-lavender-dream", name: "💜 Lavender Dream", bg: "#ede5f8", primary: "#9b72cf" },
  { id: "theme-sunset-peach", name: "🍑 Sunset Peach", bg: "#ffedd5", primary: "#f97316" },
  { id: "theme-mint-celebration", name: "🌿 Mint Fresh", bg: "#dcfce7", primary: "#10b981" },
  { id: "theme-midnight-starlight", name: "✨ Midnight Sky", bg: "#191726", primary: "#f6cf76" }
];

// Available Character Images in Public
const IMAGE_OPTIONS = {
  envelope: [
    { label: "Floral Envelope", path: "/latter1.webp" }
  ],
  teddy: [
    { label: "Teddy with Gift", path: "/teddy-gift1.webp" },
    { label: "Balloon Teddy", path: "/ballon teady1.webp" },
    { label: "Praying Teddy", path: "/pray-teddy1.webp" },
    { label: "Sleepy Teddy", path: "/teady-sleep1.webp" },
    { label: "Bunny Popper", path: "/teddy-dby-bomb1.webp" }
  ],
  cake: [
    { label: "Strawberry Cream Cake", path: "/cake1.webp" }
  ],
  bouquet: [
    { label: "Rose & Lavender Bouquet", path: "/booke1.webp" }
  ],
  camera: [
    { label: "Vintage Instant Camera", path: "/cemara1.webp" }
  ]
};

// Web Audio API Gentle Music Box Synthesizer
class MusicBoxEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timer = null;
    this.noteIndex = 0;
    this.melodyKey = "classic";
  }

  setMelody(key) {
    if (MELODIES[key]) {
      this.melodyKey = key;
      this.noteIndex = 0;
    }
  }

  initContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playNote(freq, duration) {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.018, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.9);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration * 1.4);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration * 1.5);
    overtone.stop(now + duration * 1.5);
  }

  playSparkleChime() {
    try {
      this.initContext();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        setTimeout(() => {
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(n, now);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.45);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.5);
        }, idx * 75);
      });
    } catch {}
  }

  start() {
    try {
      this.initContext();
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.scheduleNext();
    } catch {}
  }

  scheduleNext() {
    if (!this.isPlaying) return;
    const melody = MELODIES[this.melodyKey].notes;
    const note = melody[this.noteIndex % melody.length];
    this.playNote(note.f, note.d);
    this.noteIndex++;
    this.timer = setTimeout(() => this.scheduleNext(), note.d * 780);
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }
}

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [cakeSliced, setCakeSliced] = useState(false);
  const [candlesBlown, setCandlesBlown] = useState([false, false, false]); // 3 candles: left, center, right
  const [wishMade, setWishMade] = useState(false);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);

  const [lightsFlooding, setLightsFlooding] = useState(false);
  const [bulbLit, setBulbLit] = useState(false);
  const [zoomedPolaroid, setZoomedPolaroid] = useState(null);

  // Customization state
  const [recipientName, setRecipientName] = useState("Aarav");
  const [senderName, setSenderName] = useState("Riya");
  const [birthdayDate, setBirthdayDate] = useState("28 September");
  const [currentTheme, setCurrentTheme] = useState("theme-pastel-pink");
  const [selectedMelody, setSelectedMelody] = useState("classic");
  const [selectedTeddyImg, setSelectedTeddyImg] = useState("/teddy-gift1.webp");
  const [selectedFinaleTeddyImg, setSelectedFinaleTeddyImg] = useState("/ballon teady1.webp");
  const [letterContent, setLetterContent] = useState([
    "Happy birthday, you wonderful human.",
    "I wanted to make you something that felt a little like you — warm, a bit silly, and full of tiny surprises. So here it is: a small corner of the internet that exists only because you do.",
    "Thank you for every late-night talk, every ridiculous inside joke, every time you showed up without being asked. You make ordinary days feel like something worth remembering.",
    "This year, I hope you get the slow mornings, the loud laughs, the good news you've been waiting for, and at least one perfect slice of cake.",
    "Whatever you wished for back there — I hope it finds you soon. And if it takes a little while, I'll be right here, cheering the loudest.",
    "Happy birthday. Today is all yours."
  ]);

  // Custom Audio State (Instagram style trimmer)
  const [customAudioUrl, setCustomAudioUrl] = useState(null);
  const [customAudioName, setCustomAudioName] = useState("");
  const [audioDuration, setAudioDuration] = useState(30);
  const [trimStart, setTrimStart] = useState(0);
  const [trimWindow] = useState(15); // 15s preview window like Instagram reels
  const [isAudioPreviewing, setIsAudioPreviewing] = useState(false);
  const customAudioRef = useRef(null);

  // Admin Sidebar State
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState("details"); // details, theme, music, media, share

  // Form inputs for admin panel
  const [inputRecipient, setInputRecipient] = useState("Aarav");
  const [inputSender, setInputSender] = useState("Riya");
  const [inputDate, setInputDate] = useState("28 September");
  const [inputLetter, setInputLetter] = useState(letterContent.join("\n\n"));

  // Audio Engine Ref
  const musicBoxRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const confettiParticles = useRef([]);
  const animFrameRef = useRef(null);

  // Cake Swipe Refs
  const isSwipingCakeRef = useRef(false);
  const swipeStartYRef = useRef(0);
  const [sliceProgress, setSliceProgress] = useState(0);

  // Wish stars
  const [wishStars, setWishStars] = useState([]);

  // Generate Shareable URL
  const getShareUrl = useCallback(() => {
    if (typeof window === "undefined") return "";
    const payload = {
      r: recipientName,
      s: senderName,
      d: birthdayDate,
      t: currentTheme,
      m: selectedMelody,
      ti: selectedTeddyImg,
      fi: selectedFinaleTeddyImg,
      l: letterContent
    };
    try {
      const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
      return `${window.location.origin}${window.location.pathname}#${encoded}`;
    } catch {
      return window.location.href;
    }
  }, [recipientName, senderName, birthdayDate, currentTheme, selectedMelody, selectedTeddyImg, selectedFinaleTeddyImg, letterContent]);

  // Read URL Hash once on mount using event listener or window check
  useEffect(() => {
    const handleHashLoad = () => {
      try {
        const hash = window.location.hash.slice(1);
        if (!hash) return;
        const jsonStr = decodeURIComponent(atob(hash));
        const data = JSON.parse(jsonStr);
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
        if (data.l && Array.isArray(data.l)) {
          setLetterContent(data.l);
          setInputLetter(data.l.join("\n\n"));
        }
      } catch (e) {
        console.warn("Could not parse hash config:", e);
      }
    };

    window.addEventListener("hashchange", handleHashLoad);
    // Initialize if hash already exists
    if (window.location.hash) {
      window.setTimeout(handleHashLoad, 0);
    }
    return () => window.removeEventListener("hashchange", handleHashLoad);
  }, []);


  // Initialize Audio Engine once
  useEffect(() => {
    musicBoxRef.current = new MusicBoxEngine();
    return () => {
      if (musicBoxRef.current) {
        musicBoxRef.current.stop();
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  // Update Melody
  useEffect(() => {
    if (musicBoxRef.current) {
      musicBoxRef.current.setMelody(selectedMelody);
    }
  }, [selectedMelody]);

  // Update Body Theme
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.body.className = `${currentTheme} min-h-full flex flex-col font-sans`;
      if (currentStep === 2) {
        document.body.classList.add("dark-room");
      } else if (currentStep === 3) {
        document.body.classList.add("pastel-stripes");
      }
    }
  }, [currentStep, currentTheme]);

  // Confetti Canvas management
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
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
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

    render();

    return () => {
      window.removeEventListener("resize", resize);
    };
  }, []);

  const launchConfetti = useCallback((count = 75, continuous = false) => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const colors = ["#f7a8b8", "#ffd166", "#b8e0d2", "#d5c2f0", "#ff8fa3", "#90dbf4"];
    for (let i = 0; i < count; i++) {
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
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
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
  }, []);

  const toggleMusic = () => {
    if (customAudioUrl && customAudioRef.current) {
      if (isPlayingMusic) {
        customAudioRef.current.pause();
        setIsPlayingMusic(false);
      } else {
        customAudioRef.current.currentTime = trimStart;
        customAudioRef.current.play().then(() => setIsPlayingMusic(true)).catch(() => {});
      }
      return;
    }

    if (!musicBoxRef.current) return;
    const playing = musicBoxRef.current.toggle();
    setIsPlayingMusic(playing);
  };

  // Handle Local Music Upload
  const handleAudioUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomAudioUrl(url);
    setCustomAudioName(file.name);
    setTrimStart(0);
    if (musicBoxRef.current) musicBoxRef.current.stop();
    setIsPlayingMusic(false);
  };

  // Instagram-style audio preview handler
  const handleToggleAudioPreview = () => {
    if (!customAudioRef.current) return;
    if (isAudioPreviewing) {
      customAudioRef.current.pause();
      setIsAudioPreviewing(false);
    } else {
      customAudioRef.current.currentTime = trimStart;
      customAudioRef.current.play().then(() => setIsAudioPreviewing(true)).catch(() => {});
    }
  };


  const goToStep = useCallback((step) => {
    setCurrentStep(step);
    if (step === 3) {
      launchConfetti(60, false);
    } else if (step === 8) {
      confettiParticles.current = [];
      launchConfetti(70, true);
    } else {
      confettiParticles.current = confettiParticles.current.filter((p) => !p.continuous);
    }
  }, [launchConfetti]);

  // Screen 1: Envelope Click
  const handleOpenEnvelope = () => {
    if (envelopeOpened) return;
    setEnvelopeOpened(true);
    try {
      if (musicBoxRef.current) {
        musicBoxRef.current.playSparkleChime();
        if (!isPlayingMusic) {
          musicBoxRef.current.start();
          setIsPlayingMusic(true);
        }
      }
    } catch (err) {
      console.warn("Audio start error:", err);
    }
    setTimeout(() => {
      goToStep(2);
    }, 700);
  };

  // Screen 2: Turn on lights
  const handleTurnOnLights = () => {
    setBulbLit(true);
    if (musicBoxRef.current) musicBoxRef.current.playSparkleChime();
    setTimeout(() => {
      setLightsFlooding(true);
    }, 180);
    setTimeout(() => {
      goToStep(3);
      setTimeout(() => {
        setLightsFlooding(false);
      }, 450);
    }, 820);
  };

  // All 3 candles blown check
  const allCandlesBlown = candlesBlown.every(Boolean);

  // Handle Blowing Out Individual Candle
  const handleBlowCandle = (index) => {
    if (candlesBlown[index]) return;
    setCandlesBlown((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });
    if (musicBoxRef.current) {
      musicBoxRef.current.playSparkleChime();
    }
  };

  // Screen 4: Cake Slicing
  const completeCakeSlice = useCallback(() => {
    if (cakeSliced) return;
    setCakeSliced(true);
    setSliceProgress(1);
    if (musicBoxRef.current) musicBoxRef.current.playSparkleChime();
    launchConfetti(95, false);
  }, [cakeSliced, launchConfetti]);

  const onCakePointerDown = (e) => {
    if (!allCandlesBlown || cakeSliced) return;
    isSwipingCakeRef.current = true;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    swipeStartYRef.current = clientY;
    setSliceProgress(0.12);
  };

  const onCakePointerMove = (e) => {
    if (!allCandlesBlown || !isSwipingCakeRef.current || cakeSliced) return;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const deltaY = clientY - swipeStartYRef.current;
    const progress = Math.max(0.1, Math.min(1, deltaY / 130));
    setSliceProgress(progress);

    if (progress >= 0.75) {
      isSwipingCakeRef.current = false;
      completeCakeSlice();
    }
  };

  const onCakePointerUp = (e) => {
    if (!allCandlesBlown || !isSwipingCakeRef.current || cakeSliced) return;
    isSwipingCakeRef.current = false;
    const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
    if (Math.abs(clientY - swipeStartYRef.current) < 14 || sliceProgress > 0.45) {
      completeCakeSlice();
    } else {
      setSliceProgress(0);
    }
  };


  // Screen 5: Make a wish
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
        goToStep(6);
      }, 2300);
    } else {
      goToStep(6);
    }
  }, [wishMade, goToStep]);

  // Screen 8: Replay
  const handleReplay = () => {
    setCakeSliced(false);
    setCandlesBlown([false, false, false]);
    setWishMade(false);
    setEnvelopeOpened(false);
    setBulbLit(false);
    setWishStars([]);
    goToStep(1);
  };


  // Save Admin Form Changes
  const handleApplyAdminChanges = () => {
    const rName = inputRecipient.trim() || "Aarav";
    const sName = inputSender.trim() || "Riya";
    const bDate = inputDate.trim() || "28 September";
    setRecipientName(rName);
    setSenderName(sName);
    setBirthdayDate(bDate);

    if (inputLetter.trim()) {
      setLetterContent(inputLetter.trim().split(/\n\s*\n/).filter(Boolean));
    }
  };

  const shareableLink = getShareUrl();

  // Copy Link
  const handleCopyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shareableLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };


  // WhatsApp Share
  const handleShareWhatsApp = () => {
    const msg = `🎉 Hey ${recipientName}! A special birthday surprise has been created just for you with love from ${senderName}. Open it here: ${shareableLink}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  };

  // QR Code Image URL (using high reliability qrserver api)
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareableLink)}&bgcolor=ffffff&color=38282e&margin=2`;

  return (
    <div className="relative flex flex-col items-center justify-between min-h-[100dvh] overflow-x-hidden">
      {/* Light Flood Overlay */}
      <div className={`light-flood fixed inset-0 z-50 ${lightsFlooding ? "flooding" : ""}`} />

      {/* Confetti Canvas */}
      <canvas ref={confettiCanvasRef} className="fixed inset-0 pointer-events-none z-40" />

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
          {/* Drifting Clouds across the full screen width */}
          <div className="absolute top-6 right-[-2%] sm:right-[5%] w-60 sm:w-88 opacity-60 animate-night-cloud-1 drop-shadow-md">
            <Image
              src="/cloud1.webp"
              alt="Night Cloud"
              width={350}
              height={210}
              className="w-full h-auto select-none brightness-90 contrast-125"
              priority
            />
          </div>

          <div className="absolute top-2 left-[-4%] sm:left-[2%] w-64 sm:w-96 opacity-45 animate-night-cloud-2">
            <Image
              src="/cloud1.webp"
              alt="Night Cloud"
              width={380}
              height={230}
              className="w-full h-auto select-none brightness-75 opacity-80"
              priority
            />
          </div>

          <div className="absolute top-[38%] left-[-6%] sm:left-[1%] w-56 sm:w-80 opacity-35 animate-night-cloud-1">
            <Image
              src="/cloud1.webp"
              alt="Night Cloud"
              width={320}
              height={190}
              className="w-full h-auto select-none brightness-75"
            />
          </div>

          <div className="absolute bottom-8 right-[-3%] sm:right-[3%] w-68 sm:w-96 opacity-40 animate-night-cloud-2">
            <Image
              src="/cloud1.webp"
              alt="Night Cloud"
              width={380}
              height={230}
              className="w-full h-auto select-none brightness-75"
            />
          </div>

          <div className="absolute bottom-4 left-[-2%] sm:left-[6%] w-60 sm:w-88 opacity-35 animate-night-cloud-1">
            <Image
              src="/cloud1.webp"
              alt="Night Cloud"
              width={350}
              height={210}
              className="w-full h-auto select-none brightness-75"
            />
          </div>

          {/* Big Watercolor Stars across the full screen */}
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

          {/* Constellation of Twinkling Diamond Stars across entire monitor */}
          {[
            { top: "6%", left: "6%", size: "text-xs", delay: "0.2s" },
            { top: "12%", left: "20%", size: "text-sm", delay: "1.1s" },
            { top: "8%", left: "45%", size: "text-xs", delay: "2.4s" },
            { top: "10%", right: "30%", size: "text-sm", delay: "0.7s" },
            { top: "5%", right: "14%", size: "text-xs", delay: "1.9s" },
            { top: "25%", left: "4%", size: "text-sm", delay: "0.4s" },
            { top: "34%", left: "16%", size: "text-xs", delay: "1.7s" },
            { top: "28%", right: "22%", size: "text-sm", delay: "2.2s" },
            { top: "32%", right: "5%", size: "text-xs", delay: "0.9s" },
            { top: "50%", left: "6%", size: "text-xs", delay: "1.3s" },
            { top: "58%", left: "22%", size: "text-sm", delay: "2.0s" },
            { top: "52%", right: "18%", size: "text-xs", delay: "0.6s" },
            { top: "48%", right: "4%", size: "text-sm", delay: "1.5s" },
            { top: "72%", left: "4%", size: "text-xs", delay: "2.3s" },
            { top: "68%", left: "26%", size: "text-sm", delay: "0.8s" },
            { top: "75%", right: "24%", size: "text-xs", delay: "1.2s" },
            { top: "65%", right: "6%", size: "text-sm", delay: "2.7s" },
            { top: "88%", left: "10%", size: "text-xs", delay: "0.3s" },
            { top: "84%", left: "36%", size: "text-sm", delay: "1.6s" },
            { top: "86%", right: "34%", size: "text-xs", delay: "2.5s" },
            { top: "90%", right: "10%", size: "text-xs", delay: "1.0s" }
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

      {/* Ambient Clouds, Stars & Hearts */}
      {currentStep !== 2 && (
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
      <header className={`w-full ${currentStep === 3 ? "max-w-5xl" : "max-w-md"} px-4 pt-4 pb-2 flex items-center justify-between z-30 relative transition-all duration-300`}>
        <div className="flex items-center gap-1.5" aria-label="Surprise progress">
          {[1, 2, 3, 4, 5, 6, 7].map((dotIndex) => {
            const activeDot = Math.min(currentStep, 7);
            const isDark = currentStep === 2;
            let dotClasses = "h-1.5 rounded-full transition-all duration-300 cursor-pointer ";
            if (dotIndex === activeDot) {
              dotClasses += isDark ? "w-6 bg-[#f6cf76]" : "w-6 bg-[#e56b81]";
            } else if (dotIndex < activeDot) {
              dotClasses += isDark ? "w-1.5 bg-[#f6cf76]/50" : "w-1.5 bg-[#e56b81]/50";
            } else {
              dotClasses += isDark ? "w-1.5 bg-white/25" : "w-1.5 bg-[#d9c3c9]";
            }
            return (
              <button
                key={dotIndex}
                aria-label={`Step ${dotIndex}`}
                onClick={() => dotIndex < currentStep && goToStep(dotIndex)}
                className={dotClasses}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {/* Admin Control Sidebar Trigger */}
          <button
            onClick={() => setIsAdminOpen(true)}
            title="Open Admin Control Panel"
            className="px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-all bg-white/90 hover:bg-white text-[#d9526b] border border-pink-300/80 shadow-md backdrop-blur-sm cursor-pointer hover:scale-105 active:scale-95"
          >
            <span className="text-sm">⚙️</span>
            <span>Admin</span>
          </button>

          <button
            onClick={toggleMusic}
            aria-label="Toggle Background Music"
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all bg-white/85 hover:bg-white text-[#574147] border border-pink-200/80 shadow-sm backdrop-blur-sm cursor-pointer"
          >
            <span className="flex items-end gap-[2px] h-3">
              <span
                className="w-[2px] bg-[#e56b81] rounded-full h-1.5"
                style={{ animation: isPlayingMusic ? "eqBar 0.7s ease-in-out 0s infinite" : "none" }}
              />
              <span
                className="w-[2px] bg-[#e56b81] rounded-full h-2.5"
                style={{ animation: isPlayingMusic ? "eqBar 0.7s ease-in-out 0.2s infinite" : "none" }}
              />
              <span
                className="w-[2px] bg-[#e56b81] rounded-full h-1"
                style={{ animation: isPlayingMusic ? "eqBar 0.7s ease-in-out 0.4s infinite" : "none" }}
              />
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
      <main className="w-full max-w-md flex-1 flex flex-col items-center justify-center px-5 pb-8 pt-2 z-20 relative">

        {/* SCREEN 1: ENVELOPE */}
        {currentStep === 1 && (
          <section className="screen-section active visible flex-col items-center text-center w-full">
            <p className="font-serif-display italic text-[#e56b81] text-lg tracking-wide mb-1">
              a little something <span className="not-italic text-amber-400">✦</span>
            </p>
            <h1 className="font-serif-display text-[38px] sm:text-[42px] leading-[1.08] font-semibold text-[#38282e] mb-2.5">
              There&apos;s<br />
              something <span className="italic text-[#e56b81]">for you.</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#7c676e] max-w-[260px] mb-7">
              A tiny birthday surprise, made just for you.
            </p>

            <div
              onClick={handleOpenEnvelope}
              className={`relative w-[280px] sm:w-[320px] mb-8 cursor-pointer group animate-float-gentle transition-transform duration-500 ${
                envelopeOpened ? "scale-105" : "hover:scale-[1.03]"
              }`}
              title="Tap to open envelope"
            >
              <Image
                src="/latter1.webp"
                alt="Birthday Surprise Envelope"
                width={360}
                height={260}
                priority
                className="w-full h-auto drop-shadow-[0_18px_32px_rgba(148,96,110,0.22)] select-none"
              />
              <div className="absolute bottom-5 inset-x-0 text-center">
                <span className="font-serif-display italic text-sm text-[#e56b81] bg-white/80 px-3 py-1 rounded-full shadow-sm backdrop-blur-xs border border-pink-100">
                  For {recipientName} ✨
                </span>
              </div>
            </div>

            <button onClick={handleOpenEnvelope} className="btn-pill-pink px-6 py-3.5 text-sm sm:text-base font-semibold flex items-center gap-3 cursor-pointer">
              <span className="w-6 h-6 rounded-full bg-white/25 flex items-center justify-center text-xs shadow-inner">♥</span>
              <span>Open your surprise ✨</span>
            </button>
          </section>
        )}

        {/* SCREEN 2: DARK ROOM */}
        {currentStep === 2 && (
          <section className="screen-section active visible flex-col items-center justify-between text-center w-full min-h-[76dvh] relative py-4 z-10">
            {/* Hanging Bulb / Lamp */}
            <div className="absolute -top-6 left-4 sm:left-6 animate-sway z-20">
              <svg className="w-16 h-36 overflow-visible" viewBox="0 0 64 150" fill="none">
                <line x1="32" y1="0" x2="32" y2="88" stroke="#6f6a82" strokeWidth="2.5" />
                <rect x="24" y="86" width="16" height="14" rx="3" fill="#4f4a63" />
                <rect x="26" y="100" width="12" height="5" rx="2" fill="#3a364a" />
                <circle cx="32" cy="122" r="34" fill="#ffe699" opacity={bulbLit ? 0.95 : 0} className="transition-opacity duration-300" />
                <path d="M26 105H38C44 110 47 116 47 123C47 131.5 40.3 138 32 138C23.7 138 17 131.5 17 123C17 116 20 110 26 105Z" fill={bulbLit ? "#fff3b0" : "#363247"} stroke="#5c5673" strokeWidth="1.5" />
                <path d="M29 105V119L32 116L35 119V105" stroke={bulbLit ? "#f59e0b" : "#7d7696"} strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </div>

            {/* Sleeping Moon with Breathing Moonlight Halo */}
            <div className="absolute -top-2 right-2 sm:right-4 w-28 sm:w-34 animate-float-slow z-20">
              <div className="absolute inset-0 bg-amber-300/30 blur-2xl rounded-full scale-125 animate-moon-halo pointer-events-none" />
              <Image
                src="/moon1.webp"
                alt="Sleeping Moon"
                width={140}
                height={140}
                className="w-full h-auto drop-shadow-[0_12px_24px_rgba(246,198,103,0.35)] select-none relative z-10"
              />
            </div>

            {/* Central Narrative */}
            <div className="my-auto pt-16 pb-8 px-2 z-10">
              <p className="font-serif-display italic text-[#f6cf76] text-2xl mb-2 tracking-wide">
                Shhh...
              </p>
              <h2 className="font-serif-display text-[36px] sm:text-[40px] leading-[1.12] font-semibold text-white mb-3">
                The room is<br />waiting for you.
              </h2>
              <p className="text-xs sm:text-sm text-[#a69eb8] mb-8">
                Someone left the lights off on purpose.
              </p>

              <button onClick={handleTurnOnLights} className="btn-glass-gold px-7 py-3.5 text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 active:scale-95 transition-all">
                <span>Turn on the lights</span>
                <span>✨</span>
              </button>
            </div>

            {/* Sleepy Teddy with Gentle Breathing Animation */}
            <div className="self-start -ml-2 mt-2 w-32 sm:w-36 animate-sleep-breath relative z-10">
              <div className="absolute -top-4 right-2 flex flex-col items-center pointer-events-none select-none text-amber-200/80 font-serif italic text-xs animate-float-gentle">
                <span className="text-[10px] opacity-70">z</span>
                <span className="text-xs opacity-90 -mt-1">z</span>
                <span className="text-sm opacity-100 -mt-1">Z</span>
              </div>
              <Image
                src="/teady-sleep1.webp"
                alt="Sleepy Teddy"
                width={150}
                height={150}
                className="w-full h-auto drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)] select-none"
              />
            </div>
          </section>
        )}

        {/* SCREEN 3: BIRTHDAY REVEAL */}
        {currentStep === 3 && (
          <section className="screen-section active visible flex-col items-center text-center w-full relative pt-6 pb-2">
            <div className="w-full -mt-7 mb-2 overflow-hidden px-1">
              <Image
                src="/decorate-wall1.webp"
                alt="Party Garland"
                width={420}
                height={90}
                className="w-full h-auto drop-shadow-sm select-none"
              />
            </div>

            <p className="font-serif-display italic text-[#e56b81] text-base sm:text-lg mb-0.5">
              Look who&apos;s having a birthday...
            </p>
            <h2 className="font-serif-display text-[36px] sm:text-[40px] leading-[1.05] font-semibold text-[#38282e]">
              Happy Birthday,
            </h2>
            <div className="font-script text-[52px] sm:text-[58px] leading-[1.05] text-[#e56b81] mb-3 drop-shadow-sm">
              <span>{recipientName}</span> <span className="text-2xl align-middle">✨</span>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 border border-pink-200/70 shadow-sm text-xs sm:text-sm font-medium text-[#5c454c] mb-5">
              <span>🗓️</span>
              <span>{birthdayDate}</span>
            </div>

            <button onClick={() => goToStep(4)} className="btn-pill-pink px-7 py-3 text-sm sm:text-base font-semibold inline-flex items-center gap-2 mb-4 cursor-pointer">
              <span>There&apos;s more</span>
              <span>🎀</span>
            </button>

            <div className="w-full max-w-[340px] mx-auto flex items-end justify-center gap-2 mt-2">
              <div className="w-32 sm:w-36 animate-float-slow">
                <Image
                  src={selectedTeddyImg}
                  alt="Teddy with Gift"
                  width={160}
                  height={220}
                  className="w-full h-auto drop-shadow-md select-none"
                />
              </div>
              <div className="w-32 sm:w-36 animate-float-slow" style={{ animationDelay: "1s" }}>
                <Image
                  src="/teddy-dby-bomb1.webp"
                  alt="Bunny with Confetti Popper"
                  width={160}
                  height={220}
                  className="w-full h-auto drop-shadow-md select-none"
                />
              </div>
            </div>
          </section>
        )}

        {/* SCREEN 4: CAKE CUTTING WITH 3 INTERACTIVE CANDLES */}
        {currentStep === 4 && (
          <section className="screen-section active visible flex-col items-center text-center w-full">
            <p className="font-serif-display italic text-[#e56b81] text-lg mb-0.5">
              Cake time
            </p>
            <h2 className="font-serif-display text-[34px] sm:text-[38px] leading-[1.1] font-semibold text-[#38282e] mb-1.5">
              {cakeSliced
                ? "First slice made! 🎂"
                : !allCandlesBlown
                ? "Blow out the 3 candles! 🕯️"
                : "Now cut your birthday cake! 🔪"}
            </h2>
            <p className="text-xs sm:text-sm text-[#7c676e] mb-4">
              {cakeSliced
                ? "The first slice is always the sweetest."
                : !allCandlesBlown
                ? "Tap each candle flame to blow it out before cutting."
                : "All candles are blown! Swipe down to slice the cake."}
            </p>

            {/* Candle Blow-Out Progress Indicator */}
            {!cakeSliced && (
              <div className="flex items-center gap-2 mb-3 bg-white/80 px-3.5 py-1.5 rounded-full border border-pink-200/80 shadow-xs">
                <span className="text-xs font-semibold text-[#5c454c]">Candles:</span>
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    className={`w-3 h-3 rounded-full transition-all ${
                      candlesBlown[idx] ? "bg-gray-300" : "bg-amber-400 shadow-[0_0_8px_#f59e0b] animate-pulse"
                    }`}
                  />
                ))}
                <span className="text-[11px] font-bold text-[#e56b81] ml-1">
                  {candlesBlown.filter(Boolean).length}/3 blown
                </span>
              </div>
            )}

            {/* Interactive Custom Layered Cake Stage */}
            <div
              onMouseDown={onCakePointerDown}
              onMouseMove={onCakePointerMove}
              onMouseUp={onCakePointerUp}
              onTouchStart={onCakePointerDown}
              onTouchMove={onCakePointerMove}
              onTouchEnd={onCakePointerUp}
              className={`relative w-[320px] h-[370px] flex items-center justify-center select-none mb-4 ${
                allCandlesBlown && !cakeSliced ? "touch-none cursor-ns-resize" : ""
              }`}
            >
              <div className={`relative w-full h-full flex items-center justify-center ${cakeSliced ? "cake-is-cut" : ""}`}>
                
                {/* 3 Interactive Candles Anchored Directly on Top of Tier 1 */}
                {!cakeSliced && (
                  <div
                    className="absolute left-1/2 -translate-x-1/2 flex items-end justify-center gap-6 z-40 pointer-events-auto"
                    style={{ bottom: "248px" }}
                  >
                    {[
                      { idx: 0, color: "from-pink-300 via-rose-300 to-pink-400", h: "h-10", w: "w-3.5", label: "Left Candle" },
                      { idx: 1, color: "from-amber-300 via-yellow-300 to-amber-400", h: "h-12", w: "w-4", label: "Center Candle" },
                      { idx: 2, color: "from-purple-300 via-indigo-300 to-purple-400", h: "h-10", w: "w-3.5", label: "Right Candle" }
                    ].map((c) => (
                      <div
                        key={c.idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBlowCandle(c.idx);
                        }}
                        className="flex flex-col items-center cursor-pointer group p-1 -m-1"
                        title="Click to blow out candle"
                      >
                        {/* Flame or Extinguished Smoke */}
                        {!candlesBlown[c.idx] ? (
                          <div className="relative mb-0.5 candle-flame-active group-hover:scale-125 transition-transform">
                            <div className="w-5 h-7 rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-yellow-100 shadow-[0_0_16px_#f59e0b] border border-amber-200" />
                            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-2 h-3.5 rounded-full bg-white opacity-95" />
                          </div>
                        ) : (
                          <div className="w-5 h-7 flex flex-col items-center justify-end mb-0.5 candle-smoke">
                            <span className="text-gray-400 font-bold text-xs animate-bounce">💨</span>
                          </div>
                        )}

                        {/* Candle Wick */}
                        <div className="w-[2px] h-1.5 bg-neutral-700 rounded-full" />

                        {/* Candle Wax Stick with Candy Stripes */}
                        <div
                          className={`${c.w} ${c.h} rounded-t-sm bg-gradient-to-b ${c.color} shadow-sm border border-black/10 relative overflow-hidden`}
                        >
                          <div className="absolute inset-0 opacity-40 bg-[repeating-linear-gradient(45deg,#ffffff,#ffffff_4px,transparent_4px,transparent_8px)]" />
                        </div>

                        {/* Cream Base / Wax Drop embedded into the cake surface */}
                        <div className="w-4 h-1.5 rounded-full bg-white shadow-xs border border-pink-100 -mt-0.5 z-10" />
                      </div>
                    ))}
                  </div>
                )}

                {/* Cake Left Split Half (Custom 3D Tiered Pastel Cake) */}
                <div
                  className="cake-split-left absolute inset-0 flex items-center justify-center overflow-hidden"
                  style={{ clipPath: "polygon(0 0, 50% 0, 50% 100%, 0 100%)" }}
                >
                  <div className="w-[280px] h-[280px] relative flex flex-col items-center justify-end pb-3">
                    <div className="w-[150px] h-[64px] rounded-t-2xl cake-tier-gradient border border-pink-200 relative flex items-start justify-center overflow-hidden">
                      <div className="w-full flex justify-around">
                        <span className="w-5 h-4 bg-white rounded-b-full shadow-xs" />
                        <span className="w-6 h-6 bg-white rounded-b-full shadow-xs" />
                        <span className="w-5 h-4 bg-white rounded-b-full shadow-xs" />
                      </div>
                      <span className="absolute bottom-2 text-xs">🍓 🌸 🍓</span>
                    </div>

                    <div className="w-[210px] h-[75px] rounded-t-2xl cake-tier-gradient border border-pink-200 relative flex items-start justify-center overflow-hidden -mt-1">
                      <div className="w-full flex justify-around">
                        <span className="w-6 h-5 bg-white rounded-b-full shadow-xs" />
                        <span className="w-7 h-7 bg-white rounded-b-full shadow-xs" />
                        <span className="w-6 h-5 bg-white rounded-b-full shadow-xs" />
                        <span className="w-7 h-7 bg-white rounded-b-full shadow-xs" />
                      </div>
                      <span className="absolute bottom-2 text-xs">✨ 💖 ✨ 💖 ✨</span>
                    </div>

                    <div className="w-[265px] h-[85px] rounded-t-3xl cake-tier-gradient border border-pink-200 relative flex items-start justify-center overflow-hidden -mt-1">
                      <div className="w-full flex justify-around">
                        <span className="w-7 h-6 bg-white rounded-b-full shadow-xs" />
                        <span className="w-8 h-8 bg-white rounded-b-full shadow-xs" />
                        <span className="w-7 h-6 bg-white rounded-b-full shadow-xs" />
                        <span className="w-8 h-8 bg-white rounded-b-full shadow-xs" />
                        <span className="w-7 h-6 bg-white rounded-b-full shadow-xs" />
                      </div>
                      <span className="absolute bottom-3 text-sm">🍓 🍓 🍓 🍓 🍓</span>
                    </div>

                    <div className="w-[285px] h-[16px] bg-gradient-to-r from-[#fae8ee] via-white to-[#fae8ee] rounded-full border border-pink-200 shadow-md -mt-1" />
                  </div>
                </div>

                {/* Cake Right Split Half */}
                <div
                  className="cake-split-right absolute inset-0 flex items-center justify-center overflow-hidden"
                  style={{ clipPath: "polygon(50% 0, 100% 0, 100% 100%, 50% 100%)" }}
                >
                  <div className="w-[280px] h-[280px] relative flex flex-col items-center justify-end pb-3">
                    <div className="w-[150px] h-[64px] rounded-t-2xl cake-tier-gradient border border-pink-200 relative flex items-start justify-center overflow-hidden">
                      <div className="w-full flex justify-around">
                        <span className="w-5 h-4 bg-white rounded-b-full shadow-xs" />
                        <span className="w-6 h-6 bg-white rounded-b-full shadow-xs" />
                        <span className="w-5 h-4 bg-white rounded-b-full shadow-xs" />
                      </div>
                      <span className="absolute bottom-2 text-xs">🍓 🌸 🍓</span>
                    </div>

                    <div className="w-[210px] h-[75px] rounded-t-2xl cake-tier-gradient border border-pink-200 relative flex items-start justify-center overflow-hidden -mt-1">
                      <div className="w-full flex justify-around">
                        <span className="w-6 h-5 bg-white rounded-b-full shadow-xs" />
                        <span className="w-7 h-7 bg-white rounded-b-full shadow-xs" />
                        <span className="w-6 h-5 bg-white rounded-b-full shadow-xs" />
                        <span className="w-7 h-7 bg-white rounded-b-full shadow-xs" />
                      </div>
                      <span className="absolute bottom-2 text-xs">✨ 💖 ✨ 💖 ✨</span>
                    </div>

                    <div className="w-[265px] h-[85px] rounded-t-3xl cake-tier-gradient border border-pink-200 relative flex items-start justify-center overflow-hidden -mt-1">
                      <div className="w-full flex justify-around">
                        <span className="w-7 h-6 bg-white rounded-b-full shadow-xs" />
                        <span className="w-8 h-8 bg-white rounded-b-full shadow-xs" />
                        <span className="w-7 h-6 bg-white rounded-b-full shadow-xs" />
                        <span className="w-8 h-8 bg-white rounded-b-full shadow-xs" />
                        <span className="w-7 h-6 bg-white rounded-b-full shadow-xs" />
                      </div>
                      <span className="absolute bottom-3 text-sm">🍓 🍓 🍓 🍓 🍓</span>
                    </div>

                    <div className="w-[285px] h-[16px] bg-gradient-to-r from-[#fae8ee] via-white to-[#fae8ee] rounded-full border border-pink-200 shadow-md -mt-1" />
                  </div>
                </div>

                {/* Slicing Track & Knife Follower */}
                {allCandlesBlown && !cakeSliced && (
                  <>
                    <div className="absolute top-10 bottom-10 left-1/2 -translate-x-1/2 w-[2px] border-l-2 border-dashed border-[#e56b81]/80 pointer-events-none">
                      <span className="absolute -top-1 -left-[5px] w-3 h-3 rounded-full bg-[#e56b81] shadow-sm animate-ping opacity-60"></span>
                    </div>

                    {sliceProgress > 0 && (
                      <div
                        className="absolute top-10 left-1/2 -translate-x-1/2 w-1.5 bg-gradient-to-b from-amber-300 via-pink-400 to-[#e56b81] rounded-full shadow-[0_0_12px_#ff9ebb] transition-all"
                        style={{ height: `${Math.max(10, sliceProgress * 250)}px` }}
                      />
                    )}

                    <div
                      className={`absolute left-1/2 -translate-x-1/2 pointer-events-none z-30 transition-all ${
                        sliceProgress === 0 ? "animate-knife-prompt" : ""
                      }`}
                      style={{
                        top: sliceProgress === 0 ? "20px" : `${20 + sliceProgress * 230}px`
                      }}
                    >
                      <div className="relative -ml-4 flex items-center gap-1.5">
                        <div className="knife-blade bg-white/95 px-3 py-1.5 rounded-full shadow-lg border border-pink-200 flex items-center gap-1.5 backdrop-blur-xs">
                          <span className="text-xl">🔪</span>
                          <span className="text-[11px] font-bold text-[#e56b81] whitespace-nowrap">
                            {sliceProgress === 0 ? "Swipe to cut!" : "Cutting..."}
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Action Buttons depending on candle blowout & cut state */}
            {!allCandlesBlown ? (
              <button
                onClick={() => setCandlesBlown([true, true, true])}
                className="btn-pill-cream px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer opacity-90 hover:opacity-100 shadow-sm"
              >
                <span>Blow out all 3 candles</span>
                <span>💨</span>
              </button>
            ) : !cakeSliced ? (
              <button
                onClick={completeCakeSlice}
                className="btn-pill-cream px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer opacity-90 hover:opacity-100 shadow-sm"
              >
                <span>Tap here to cut cake directly</span>
                <span>🎂</span>
              </button>
            ) : (
              <button
                onClick={() => goToStep(5)}
                className="btn-pill-pink px-7 py-3.5 text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer shadow-lg animate-pulse"
              >
                <span>Make a wish now</span>
                <span>✨</span>
              </button>
            )}
          </section>
        )}

        {/* SCREEN 5: MAKE A WISH */}
        {currentStep === 5 && (
          <section className="screen-section active visible flex-col items-center text-center w-full relative">
            <div className="absolute inset-0 pointer-events-none overflow-visible">
              {wishStars.map((star) => (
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
            </div>

            <div className="w-[200px] sm:w-[230px] mb-4 animate-float-gentle">
              <Image
                src="/pray-teddy1.webp"
                alt="Teddy Making a Wish"
                width={240}
                height={280}
                className="w-full h-auto drop-shadow-[0_16px_28px_rgba(148,96,110,0.2)] select-none"
                priority
              />
            </div>

            <h2 className="font-serif-display text-[36px] sm:text-[40px] leading-[1.12] font-semibold text-[#38282e] mb-2">
              {wishMade ? "Your wish is on its way ✨" : "Close your eyes..."}
            </h2>
            <p className="text-xs sm:text-sm text-[#7c676e] mb-7 max-w-[270px]">
              {wishMade ? "Somewhere, a tiny star just said yes." : "Make a little wish for the year ahead."}
            </p>

            <button onClick={handleMakeWish} className="btn-pill-pink px-7 py-3.5 text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer">
              <span>{wishMade ? "See our memories" : "I made my wish"}</span>
              <span>✨</span>
            </button>
          </section>
        )}

        {/* SCREEN 6: POLAROID MEMORIES */}
        {currentStep === 6 && (
          <section className="screen-section active visible flex-col items-center text-center w-full">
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
            <p className="text-[11px] sm:text-xs text-[#7c676e] max-w-[270px] mb-5">
              Here&apos;s to all the laughs, chaos, late-night talks and little moments.
            </p>

            <div className="relative grid grid-cols-2 gap-3.5 w-full max-w-[330px] mb-6 px-1">
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none drop-shadow-md">
                <Image src="/heart1.webp" alt="Heart Sticker" width={38} height={38} className="select-none" />
              </div>

              <div className="absolute -left-2 bottom-7 z-20 pointer-events-none drop-shadow-md animate-float-gentle">
                <Image src="/yellow-star1.webp" alt="Star Sticker" width={36} height={36} className="select-none" />
              </div>

              {/* Polaroid 1 */}
              <div
                className={`polaroid-card -rotate-3 ${zoomedPolaroid === 1 ? "zoomed" : ""}`}
                onClick={() => setZoomedPolaroid(zoomedPolaroid === 1 ? null : 1)}
              >
                <div className="w-full aspect-square rounded bg-[#fdf2d6] overflow-hidden mb-1.5 flex items-center justify-center p-2">
                  <Image src={selectedTeddyImg} alt="Sunny Picnic" width={120} height={120} className="w-4/5 h-auto object-contain select-none" />
                </div>
                <p className="font-handwriting text-base text-[#4f3b41]">that sunny picnic</p>
              </div>

              {/* Polaroid 2 */}
              <div
                className={`polaroid-card rotate-3 ${zoomedPolaroid === 2 ? "zoomed" : ""}`}
                onClick={() => setZoomedPolaroid(zoomedPolaroid === 2 ? null : 2)}
              >
                <div className="w-full aspect-square rounded bg-[#221e38] overflow-hidden mb-1.5 flex items-center justify-center p-2">
                  <Image src="/moon1.webp" alt="Counting Stars" width={120} height={120} className="w-4/5 h-auto object-contain select-none" />
                </div>
                <p className="font-handwriting text-base text-[#4f3b41]">counting stars</p>
              </div>

              {/* Polaroid 3 */}
              <div
                className={`polaroid-card -rotate-2 ${zoomedPolaroid === 3 ? "zoomed" : ""}`}
                onClick={() => setZoomedPolaroid(zoomedPolaroid === 3 ? null : 3)}
              >
                <div className="w-full aspect-square rounded bg-[#fceae8] overflow-hidden mb-1.5 flex items-center justify-center p-2">
                  <Image src="/cake1.webp" alt="Baking Disaster" width={120} height={120} className="w-4/5 h-auto object-contain select-none" />
                </div>
                <p className="font-handwriting text-base text-[#4f3b41]">the great baking disaster</p>
              </div>

              {/* Polaroid 4 */}
              <div
                className={`polaroid-card rotate-2 ${zoomedPolaroid === 4 ? "zoomed" : ""}`}
                onClick={() => setZoomedPolaroid(zoomedPolaroid === 4 ? null : 4)}
              >
                <div className="w-full aspect-square rounded bg-[#f5e1f7] overflow-hidden mb-1.5 flex items-center justify-center p-2">
                  <Image src={selectedFinaleTeddyImg} alt="Top of the World" width={120} height={120} className="w-4/5 h-auto object-contain select-none" />
                </div>
                <p className="font-handwriting text-base text-[#4f3b41]">top of the world</p>
              </div>
            </div>

            <button onClick={() => goToStep(7)} className="btn-pill-pink px-7 py-3.5 text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer">
              <span>Read your letter</span>
              <span>💌</span>
            </button>
          </section>
        )}

        {/* SCREEN 7: PERSONAL LETTER */}
        {currentStep === 7 && (
          <section className="screen-section active visible flex-col items-center w-full">
            <div className="lined-paper relative w-full rounded-2xl px-6 pt-7 pb-6 mb-6 text-left border border-pink-100/80">
              <div className="absolute -top-7 -right-4 w-24 sm:w-28 pointer-events-none drop-shadow-md">
                <Image src="/booke1.webp" alt="Floral Bouquet" width={120} height={120} className="w-full h-auto select-none" />
              </div>

              <div className="absolute -bottom-3 -left-2 w-8 h-8 pointer-events-none drop-shadow-sm">
                <Image src="/yellow-star1.webp" alt="Star" width={32} height={32} className="select-none" />
              </div>

              <p className="font-serif-display italic text-[#e56b81] text-base mb-0.5">
                a letter, just for you
              </p>
              <h2 className="font-serif-display text-[32px] sm:text-[36px] leading-tight font-semibold text-[#38282e] mb-4">
                For you, <span className="font-script text-[40px] sm:text-[44px] text-[#e56b81] font-normal">{recipientName}</span>
              </h2>

              <div className="space-y-3.5 text-[13px] sm:text-[14px] leading-[1.68] text-[#4c393f] max-h-[330px] overflow-y-auto soft-scroll pr-1">
                {letterContent.map((paragraph, idx) => {
                  if (idx === 0 && paragraph.length > 0) {
                    const firstChar = paragraph.charAt(0);
                    const rest = paragraph.slice(1);
                    return (
                      <p key={idx}>
                        <span className="float-left font-serif-display text-[42px] leading-[0.82] pr-2 pt-1 text-[#e56b81] font-semibold">{firstChar}</span>
                        {rest}
                      </p>
                    );
                  }
                  return (
                    <p key={idx} className={idx === letterContent.length - 1 ? "font-medium text-[#38282e]" : ""}>
                      {paragraph}
                    </p>
                  );
                })}
              </div>

              <div className="mt-4 text-right pr-2">
                <p className="font-serif-display italic text-sm text-[#8a7077]">with love,</p>
                <p className="font-script text-3xl text-[#e56b81] leading-none">{senderName}</p>
              </div>
            </div>

            <button onClick={() => goToStep(8)} className="btn-pill-pink px-7 py-3.5 text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer">
              <span>One last thing</span>
              <span>🎂</span>
            </button>
          </section>
        )}

        {/* SCREEN 8: GRAND FINALE */}
        {currentStep === 8 && (
          <section className="screen-section active visible flex-col items-center text-center w-full relative">
            <div className="w-[190px] sm:w-[220px] mb-3 animate-float-slow">
              <Image
                src={selectedFinaleTeddyImg}
                alt="Teddy with Balloon"
                width={220}
                height={260}
                priority
                className="w-full h-auto drop-shadow-[0_16px_30px_rgba(148,96,110,0.22)] select-none"
              />
            </div>

            <h2 className="font-serif-display text-[38px] sm:text-[42px] leading-[1.05] font-semibold text-[#38282e]">
              Happy Birthday,
            </h2>
            <div className="font-script text-[54px] sm:text-[60px] leading-[1.05] text-[#e56b81] mb-3">
              <span>{recipientName}</span>! <span className="text-3xl align-middle">🎂</span>
            </div>

            <p className="text-xs sm:text-sm text-[#6d575e] max-w-[270px] mb-1.5">
              May this year bring you countless little reasons to smile.
            </p>
            <p className="font-serif-display italic text-base text-[#8c7279] mb-7">
              — with love, <span>{senderName}</span>
            </p>

            <button onClick={handleReplay} className="btn-pill-cream px-7 py-3.5 text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer">
              <span>Replay the surprise</span>
              <span className="text-base">↻</span>
            </button>
          </section>
        )}

      </main>

      {/* ========================================================================= */}
      {/* ADMIN CONTROL SIDEBAR (Sliding Drawer with Tabs, Live Link, QR & WhatsApp) */}
      {/* ========================================================================= */}
      {isAdminOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs transition-opacity duration-300">
          <div
            className="w-full max-w-md bg-[#fffdf9] h-full shadow-2xl flex flex-col justify-between border-l border-pink-100 animate-in slide-in-from-right duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sidebar Header */}
            <div className="px-5 py-4 border-b border-pink-100 flex items-center justify-between bg-white/70">
              <div className="flex items-center gap-2">
                <span className="text-xl">⚙️</span>
                <div>
                  <h3 className="font-serif-display text-xl font-bold text-[#38282e]">Admin Studio</h3>
                  <p className="text-[11px] text-[#7c676e]">Customize, Generate Link, QR & WhatsApp</p>
                </div>
              </div>
              <button
                onClick={() => setIsAdminOpen(false)}
                className="w-8 h-8 rounded-full bg-pink-50 hover:bg-pink-100 text-[#5c454c] flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-pink-100 px-3 bg-pink-50/50 text-[11px] font-semibold overflow-x-auto">
              <button
                onClick={() => setActiveTab("details")}
                className={`py-2.5 px-2.5 border-b-2 cursor-pointer transition-all whitespace-nowrap ${
                  activeTab === "details"
                    ? "border-[#e56b81] text-[#e56b81]"
                    : "border-transparent text-[#7c676e] hover:text-[#38282e]"
                }`}
              >
                📝 Names
              </button>
              <button
                onClick={() => setActiveTab("music")}
                className={`py-2.5 px-2.5 border-b-2 cursor-pointer transition-all whitespace-nowrap ${
                  activeTab === "music"
                    ? "border-[#e56b81] text-[#e56b81]"
                    : "border-transparent text-[#7c676e] hover:text-[#38282e]"
                }`}
              >
                🎵 Music Trimmer
              </button>
              <button
                onClick={() => setActiveTab("theme")}
                className={`py-2.5 px-2.5 border-b-2 cursor-pointer transition-all whitespace-nowrap ${
                  activeTab === "theme"
                    ? "border-[#e56b81] text-[#e56b81]"
                    : "border-transparent text-[#7c676e] hover:text-[#38282e]"
                }`}
              >
                🎨 Theme
              </button>
              <button
                onClick={() => setActiveTab("media")}
                className={`py-2.5 px-2.5 border-b-2 cursor-pointer transition-all whitespace-nowrap ${
                  activeTab === "media"
                    ? "border-[#e56b81] text-[#e56b81]"
                    : "border-transparent text-[#7c676e] hover:text-[#38282e]"
                }`}
              >
                🧸 Images
              </button>
              <button
                onClick={() => setActiveTab("share")}
                className={`py-2.5 px-2.5 border-b-2 cursor-pointer transition-all whitespace-nowrap ${
                  activeTab === "share"
                    ? "border-[#e56b81] text-[#e56b81]"
                    : "border-transparent text-[#7c676e] hover:text-[#38282e]"
                }`}
              >
                💖 Designer QR
              </button>
            </div>


            {/* Tab Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs sm:text-sm soft-scroll">

              {/* TAB 1: DETAILS */}
              {activeTab === "details" && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block font-semibold text-[#5c454c] mb-1">
                      🎂 Birthday Person Name (Kiska birthday hai)
                    </label>
                    <input
                      type="text"
                      value={inputRecipient}
                      onChange={(e) => setInputRecipient(e.target.value)}
                      placeholder="e.g. Aarav, Priya"
                      className="w-full px-3.5 py-2 rounded-xl border border-pink-200 bg-white focus:outline-none focus:border-[#e56b81] font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#5c454c] mb-1">
                      💌 Sender Name (Dene wale ka naam)
                    </label>
                    <input
                      type="text"
                      value={inputSender}
                      onChange={(e) => setInputSender(e.target.value)}
                      placeholder="e.g. Riya, Rohan"
                      className="w-full px-3.5 py-2 rounded-xl border border-pink-200 bg-white focus:outline-none focus:border-[#e56b81] font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#5c454c] mb-1">
                      🗓️ Birthday Date
                    </label>
                    <input
                      type="text"
                      value={inputDate}
                      onChange={(e) => setInputDate(e.target.value)}
                      placeholder="e.g. 28 September"
                      className="w-full px-3.5 py-2 rounded-xl border border-pink-200 bg-white focus:outline-none focus:border-[#e56b81] font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#5c454c] mb-1">
                      📜 Personal Letter (Change Note)
                    </label>
                    <textarea
                      rows={5}
                      value={inputLetter}
                      onChange={(e) => setInputLetter(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-pink-200 bg-white focus:outline-none focus:border-[#e56b81] text-xs leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* TAB: MUSIC TRIMMER (Instagram Style) */}
              {activeTab === "music" && (
                <div className="space-y-4">
                  {/* Upload from Local */}
                  <div className="p-3.5 bg-pink-50/70 border border-pink-200 rounded-2xl">
                    <label className="block font-bold text-[#38282e] mb-1">
                      📁 Upload Custom Music / Song (Local File)
                    </label>
                    <p className="text-[11px] text-[#7c676e] mb-2.5">
                      Apne phone/computer se koi bhi favorite birthday song ya audio select karein.
                    </p>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      className="block w-full text-xs text-[#5c454c] file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#e56b81] file:text-white hover:file:bg-[#d9526b] cursor-pointer"
                    />
                  </div>

                  {/* Hidden / Active Audio Element */}
                  {customAudioUrl && (
                    <audio
                      ref={customAudioRef}
                      src={customAudioUrl}
                      onLoadedMetadata={(e) => {
                        const dur = Math.floor(e.currentTarget.duration) || 30;
                        setAudioDuration(dur);
                      }}
                      onTimeUpdate={(e) => {
                        if (isAudioPreviewing && e.currentTarget.currentTime >= trimStart + trimWindow) {
                          e.currentTarget.pause();
                          setIsAudioPreviewing(false);
                          e.currentTarget.currentTime = trimStart;
                        }
                      }}
                      onEnded={() => {
                        setIsPlayingMusic(false);
                        setIsAudioPreviewing(false);
                      }}
                    />
                  )}

                  {/* Instagram Style Trimmer Box */}
                  {customAudioUrl ? (
                    <div className="p-4 bg-white rounded-2xl border border-pink-200 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold text-xs text-[#38282e] truncate max-w-[200px]">{customAudioName}</p>
                          <p className="text-[10px] text-[#e56b81] font-semibold">15s Reel-style clip selected</p>
                        </div>
                        <button
                          onClick={handleToggleAudioPreview}
                          className="px-3 py-1.5 rounded-full bg-[#e56b81] text-white text-xs font-bold flex items-center gap-1 shadow-sm hover:bg-[#d9526b] cursor-pointer"
                        >
                          <span>{isAudioPreviewing ? "⏸ Pause" : "▶ Preview"}</span>
                        </button>
                      </div>

                      {/* Waveform graphic bar */}
                      <div className="flex items-center justify-between gap-[2px] h-8 px-2 bg-pink-50 rounded-xl overflow-hidden py-1">
                        {[16, 24, 12, 28, 20, 32, 18, 26, 14, 30, 22, 28, 16, 24, 20, 32, 18, 28, 14, 26, 20, 30, 16, 24].map((h, i) => (
                          <span
                            key={i}
                            className="flex-1 bg-[#e56b81]/40 rounded-full transition-all"
                            style={{
                              height: `${h}px`,
                              backgroundColor:
                                i >= Math.floor((trimStart / audioDuration) * 24) &&
                                i <= Math.floor(((trimStart + trimWindow) / audioDuration) * 24)
                                  ? "#e56b81"
                                  : "rgba(229,107,129,0.3)"
                            }}
                          />
                        ))}
                      </div>

                      {/* Instagram style trim slider */}
                      <div>
                        <div className="flex justify-between text-[11px] font-semibold text-[#5c454c] mb-1">
                          <span>Start: {Math.floor(trimStart)}s</span>
                          <span>Clip: {Math.floor(trimStart)}s - {Math.min(audioDuration, Math.floor(trimStart + trimWindow))}s</span>
                          <span>End: {audioDuration}s</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max={Math.max(0, audioDuration - trimWindow)}
                          step="1"
                          value={trimStart}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setTrimStart(val);
                            if (customAudioRef.current) {
                              customAudioRef.current.currentTime = val;
                            }
                          }}
                          className="audio-track-slider cursor-pointer"
                        />
                        <p className="text-[10px] text-[#7c676e] mt-1 text-center">
                          💡 Slider ko drag karke gaane ka best part (e.g. hook / chorus) select karein!
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setCustomAudioUrl(null);
                          setCustomAudioName("");
                          setIsAudioPreviewing(false);
                          setIsPlayingMusic(false);
                        }}
                        className="text-[11px] text-red-500 hover:underline block text-center w-full pt-1"
                      >
                        Reset to default music box
                      </button>
                    </div>
                  ) : (
                    /* Default Melodies List */
                    <div>
                      <p className="text-[11px] font-semibold text-[#5c454c] mb-2">Or choose built-in Music Box melody:</p>
                      <div className="space-y-2">
                        {Object.keys(MELODIES).map((k) => (
                          <div
                            key={k}
                            onClick={() => setSelectedMelody(k)}
                            className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                              selectedMelody === k
                                ? "border-[#e56b81] bg-pink-50/80 font-bold"
                                : "border-pink-100 bg-white hover:bg-pink-50/30"
                            }`}
                          >
                            <span className="text-xs">{MELODIES[k].name}</span>
                            {selectedMelody === k && (
                              <span className="text-xs text-[#e56b81]">Selected ♪</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: THEME */}
              {activeTab === "theme" && (
                <div className="space-y-4">
                  <div>
                    <label className="block font-semibold text-[#5c454c] mb-2">
                      🎨 Choose Color Theme
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      {THEMES.map((th) => (
                        <div
                          key={th.id}
                          onClick={() => setCurrentTheme(th.id)}
                          className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                            currentTheme === th.id
                              ? "border-[#e56b81] bg-pink-50/80 shadow-sm"
                              : "border-pink-100 bg-white hover:bg-pink-50/30"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-5 h-5 rounded-full border border-black/10 shadow-inner"
                              style={{ backgroundColor: th.primary }}
                            />
                            <span className="font-semibold text-xs text-[#38282e]">{th.name}</span>
                          </div>
                          {currentTheme === th.id && (
                            <span className="text-[#e56b81] text-xs font-bold">Active ✓</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}


              {/* TAB 3: MEDIA (IMAGES) */}
              {activeTab === "media" && (
                <div className="space-y-4">
                  <div>
                    <label className="block font-semibold text-[#5c454c] mb-2">
                      🧸 Choose Screen 3 Character
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {IMAGE_OPTIONS.teddy.map((img) => (
                        <div
                          key={img.path}
                          onClick={() => setSelectedTeddyImg(img.path)}
                          className={`p-2 rounded-xl border flex flex-col items-center cursor-pointer transition-all ${
                            selectedTeddyImg === img.path
                              ? "border-[#e56b81] bg-pink-50 shadow-sm"
                              : "border-pink-100 bg-white"
                          }`}
                        >
                          <div className="w-16 h-16 flex items-center justify-center">
                            <Image src={img.path} alt={img.label} width={64} height={64} className="max-h-full w-auto object-contain" />
                          </div>
                          <span className="text-[11px] font-medium text-center mt-1 text-[#4c393f]">{img.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#5c454c] mb-2">
                      🎈 Choose Screen 8 Celebration Character
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {IMAGE_OPTIONS.teddy.map((img) => (
                        <div
                          key={img.path}
                          onClick={() => setSelectedFinaleTeddyImg(img.path)}
                          className={`p-2 rounded-xl border flex flex-col items-center cursor-pointer transition-all ${
                            selectedFinaleTeddyImg === img.path
                              ? "border-[#e56b81] bg-pink-50 shadow-sm"
                              : "border-pink-100 bg-white"
                          }`}
                        >
                          <div className="w-16 h-16 flex items-center justify-center">
                            <Image src={img.path} alt={img.label} width={64} height={64} className="max-h-full w-auto object-contain" />
                          </div>
                          <span className="text-[11px] font-medium text-center mt-1 text-[#4c393f]">{img.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: SHAREABLE LINK, DESIGNER QR CODE & WHATSAPP */}
              {activeTab === "share" && (
                <div className="space-y-4">
                  {/* Shareable Link Box */}
                  <div>
                    <label className="block font-semibold text-[#5c454c] mb-1">
                      🔗 Personalized Shareable Link
                    </label>
                    <p className="text-[11px] text-[#7c676e] mb-2">
                      Is link ko jise bhejenge, use aapki customized settings (naam, theme, song, letter) ke saath open hoga.
                    </p>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        readOnly
                        value={shareableLink}
                        className="flex-1 px-3 py-1.5 rounded-xl border border-pink-200 bg-pink-50/50 text-[11px] font-mono select-all truncate text-[#4c393f]"
                      />
                      <button
                        onClick={handleCopyLink}
                        className="px-3 py-1.5 bg-[#e56b81] text-white rounded-xl text-xs font-semibold cursor-pointer hover:bg-[#d9526b] transition-all shrink-0"
                      >
                        {copiedLink ? "Copied! ✓" : "Copy"}
                      </button>
                    </div>
                  </div>

                  {/* WhatsApp Direct Share Button */}
                  <div>
                    <button
                      onClick={handleShareWhatsApp}
                      className="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer text-xs sm:text-sm active:scale-95"
                    >
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                      </svg>
                      <span>Share on WhatsApp 📲</span>
                    </button>
                  </div>

                  {/* Designer Aesthetic Birthday Invitation QR Card */}
                  <div className="designer-qr-card relative p-5 rounded-3xl text-center flex flex-col items-center overflow-hidden">
                    {/* Decorative Corner Flowers & Stickers */}
                    <div className="absolute top-2 left-2 w-8 h-8 pointer-events-none opacity-85">
                      <Image src="/yellow-star1.webp" alt="Star" width={32} height={32} className="w-full h-auto" />
                    </div>
                    <div className="absolute top-2 right-2 w-7 h-7 pointer-events-none opacity-85">
                      <Image src="/heart1.webp" alt="Heart" width={28} height={28} className="w-full h-auto" />
                    </div>

                    <p className="font-serif-display italic text-[#e56b81] text-xs mb-0.5">
                      special birthday invitation
                    </p>
                    <h4 className="font-serif-display text-xl font-bold text-[#38282e] mb-1">
                      Surprise for {recipientName} ✨
                    </h4>
                    <p className="text-[10px] text-[#7c676e] max-w-[220px] mb-3">
                      Scan with your phone camera to unwrap the birthday magic!
                    </p>

                    {/* Frame with Soft Pastel Floral Border & Center Badge */}
                    <div className="relative p-3.5 bg-gradient-to-b from-[#fff5f7] via-white to-[#fff0f4] rounded-2xl shadow-lg border border-pink-200/90">
                      <div className="relative w-[170px] h-[170px] bg-white rounded-xl overflow-hidden p-1.5 flex items-center justify-center">
                        <Image
                          src={qrCodeUrl}
                          alt="Birthday Surprise QR Code"
                          width={160}
                          height={160}
                          unoptimized
                          className="rounded-lg select-none"
                        />
                        {/* Center Heart Emblem inside QR */}
                        <div className="absolute w-8 h-8 rounded-full bg-white shadow-md border border-pink-200 flex items-center justify-center text-sm pointer-events-none">
                          <span className="text-xs">🎂</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <a
                        href={qrCodeUrl}
                        download={`birthday-card-${recipientName}.png`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-1.5 rounded-full bg-pink-100 hover:bg-pink-200 text-[#d9526b] text-[11px] font-bold inline-flex items-center gap-1.5 shadow-xs transition-all"
                      >
                        <span>Download QR Card</span>
                        <span>📥</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}


            </div>

            {/* Sidebar Footer Action */}
            <div className="p-4 border-t border-pink-100 bg-white flex items-center gap-2">
              <button
                onClick={handleApplyAdminChanges}
                className="btn-pill-pink flex-1 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer shadow-md"
              >
                Apply Changes Live ✨
              </button>
              <button
                onClick={() => {
                  handleApplyAdminChanges();
                  setIsAdminOpen(false);
                }}
                className="btn-pill-cream px-4 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
