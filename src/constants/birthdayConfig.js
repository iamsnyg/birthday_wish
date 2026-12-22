// Available Melodies for Music Box
export const MELODIES = {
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
export const THEMES = [
  { id: "theme-pastel-pink", name: "🌸 Pastel Blush", bg: "#fce8eb", primary: "#e56b81" },
  { id: "theme-lavender-dream", name: "💜 Lavender Dream", bg: "#ede5f8", primary: "#9b72cf" },
  { id: "theme-sunset-peach", name: "🍑 Sunset Peach", bg: "#ffedd5", primary: "#f97316" },
  { id: "theme-mint-celebration", name: "🌿 Mint Fresh", bg: "#dcfce7", primary: "#10b981" },
  { id: "theme-midnight-starlight", name: "✨ Midnight Sky", bg: "#191726", primary: "#f6cf76" },
  { id: "theme-aurora-mesh", name: "🌌 Northern Lights", bg: "#e0f2fe", primary: "#6366f1" },
  { id: "theme-retro-polaroid", name: "📼 Retro 90s", bg: "#fef3c7", primary: "#d97706" },
  { id: "theme-cotton-candy", name: "☁️ Cotton Candy", bg: "#e0f2fe", primary: "#ec4899" },
  { id: "theme-velvet-rose", name: "🌹 Velvet Rose", bg: "#ffe4e6", primary: "#be123c" },
  { id: "theme-ocean-breeze", name: "🌊 Ocean Breeze", bg: "#cffafe", primary: "#0891b2" },
  { id: "theme-autumn-maple", name: "🍁 Autumn Maple", bg: "#ffedd5", primary: "#c2410c" }
];

// Available Character Images in Public
export const IMAGE_OPTIONS = {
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

export const DEFAULT_LETTER = [
  "Happy birthday, you wonderful human.",
  "I wanted to make you something that felt a little like you — warm, a bit silly, and full of tiny surprises. So here it is: a small corner of the internet that exists only because you do.",
  "Thank you for every late-night talk, every ridiculous inside joke, every time you showed up without being asked. You make ordinary days feel like something worth remembering.",
  "This year, I hope you get the slow mornings, the loud laughs, the good news you've been waiting for, and at least one perfect slice of cake.",
  "Whatever you wished for back there — I hope it finds you soon. And if it takes a little while, I'll be right here, cheering the loudest.",
  "Happy birthday. Today is all yours."
];

export const SLIDE_LIST = [
  { id: 1, label: "1. Envelope", icon: "💌" },
  { id: 2, label: "2. Dark Room", icon: "🌙" },
  { id: 3, label: "3. Room", icon: "🎈" },
  { id: 4, label: "4. Cake", icon: "🎂" },
  { id: 5, label: "5. Wish", icon: "✨" },
  { id: 6, label: "6. Memories", icon: "📸" },
  { id: 7, label: "7. Letter", icon: "📝" },
  { id: 8, label: "8. Finale", icon: "🎉" }
];

// V4: Occasion & Tone Quick Presets
export const OCCASION_PRESETS = [
  {
    id: "bestie",
    label: "Best Friend",
    icon: "👯",
    theme: "theme-sunset-peach",
    melody: "joyful",
    voucher: "1 Unlimited Ice-Cream + Chaos Roadtrip 🍦🚗",
    letter: [
      "Happy Birthday to my partner-in-crime!",
      "Life would be way too boring without our random 2 AM talks, terrible jokes, and spontaneous plans. Thank you for always having my back.",
      "Here is to another year of laughing until our stomachs hurt and making unforgettable memories!"
    ]
  },
  {
    id: "partner",
    label: "Partner / Love",
    icon: "💖",
    theme: "theme-pastel-pink",
    melody: "classic",
    voucher: "1 Candlelight Dinner + Long Late-Night Drive 🕯️✨",
    letter: [
      "Happy Birthday, my favorite person.",
      "Every moment with you feels softer, brighter, and infinitely happier. Thank you for being my safe place, my biggest cheerleader, and my best adventure.",
      "I hope every single wish you make today comes true — and I cannot wait to celebrate every birthday with you."
    ]
  },
  {
    id: "family",
    label: "Mom / Dad",
    icon: "🏡",
    theme: "theme-lavender-dream",
    melody: "lullaby",
    voucher: "1 Relaxing Spa / Tea Day — Zero Chores Allowed ☕💐",
    letter: [
      "Happy Birthday to the heart of our home!",
      "Thank you for every sacrifice, every warm hug, and every quiet lesson that made me who I am today. Your kindness inspires everyone around you.",
      "Wishing you endless health, peace, and reasons to smile all year long."
    ]
  },
  {
    id: "sibling",
    label: "Sibling",
    icon: "🤪",
    theme: "theme-mint-celebration",
    melody: "joyful",
    voucher: "1 Free Pizza Treat + I Won't Roast You Today 🍕🎉",
    letter: [
      "Happy Birthday, troublemaker!",
      "Even though we argue over the tiniest things, I wouldn't trade growing up with you for anything. You're annoying, yes — but you're also the best.",
      "Enjoy your cake (and yes, you owe me the biggest slice)!"
    ]
  },
  {
    id: "midnight",
    label: "Midnight Magic",
    icon: "🌙",
    theme: "theme-midnight-starlight",
    melody: "lullaby",
    voucher: "1 Stargazing Night & Midnight Dessert Run 🌠🍨",
    letter: [
      "Happy Birthday under the stars!",
      "May this new chapter bring you calm nights, bold dreams, and quiet moments of pure joy.",
      "Keep shining just as brightly as you always do."
    ]
  }
];

// V4: Cake Flavor Styles for Slide 4
export const CAKE_FLAVORS = [
  { id: "strawberry", label: "Strawberry Cream", icon: "🍓", filter: "none" },
  { id: "chocolate", label: "Choco Truffle", icon: "🍫", filter: "sepia(0.35) saturate(0.85) brightness(0.84) hue-rotate(-14deg)" },
  { id: "vanilla", label: "Golden Vanilla", icon: "🍦", filter: "hue-rotate(24deg) saturate(0.95) brightness(1.04)" }
];

// V4: Typography Moods (Google Fonts)
export const FONT_MOODS = [
  { id: "serif", label: "Cormorant Serif", sample: "Aa", cssClass: "font-mood-serif", fontFamily: "'Cormorant Garamond', Georgia, serif" },
  { id: "playful", label: "Fredoka Party", sample: "Aa", cssClass: "font-mood-playful", fontFamily: "'Fredoka', sans-serif" },
  { id: "pacifico", label: "Pacifico Brush", sample: "Aa", cssClass: "font-mood-pacifico", fontFamily: "'Pacifico', cursive" },
  { id: "royal", label: "Cinzel Royal", sample: "Aa", cssClass: "font-mood-royal", fontFamily: "'Cinzel', Georgia, serif" },
  { id: "handwritten", label: "Caveat Note", sample: "Aa", cssClass: "font-mood-handwritten", fontFamily: "'Caveat', cursive" },
  { id: "modern", label: "Space Modern", sample: "Aa", cssClass: "font-mood-modern", fontFamily: "'Space Grotesk', sans-serif" }
];

// Studio & Wish Font Color Palettes
export const STUDIO_FONT_COLORS = [
  { id: "plum", label: "Deep Plum", ink: "#2b1d30", muted: "#6b5673", accentText: "#9d174d" },
  { id: "berry", label: "Berry Wine", ink: "#4c0519", muted: "#881337", accentText: "#e11d48" },
  { id: "indigo", label: "Midnight Indigo", ink: "#1e1b4b", muted: "#4338ca", accentText: "#4f46e5" },
  { id: "emerald", label: "Forest Ink", ink: "#064e3b", muted: "#047857", accentText: "#059669" },
  { id: "bronze", label: "Warm Espresso", ink: "#431407", muted: "#9a3412", accentText: "#c2410c" },
  { id: "slate", label: "Crisp Slate", ink: "#0f172a", muted: "#475569", accentText: "#334155" }
];

// V9: Creative WhatsApp / DM Invite Message Templates (Clean Multi-line + Short Link)
export const INVITE_MESSAGE_TEMPLATES = [
  {
    id: "cozy",
    label: "💌 Sweet",
    text: "✨ *For someone truly special — {name}* 🎂\nKuch log aise hote hain jo bina kuch kahe har din ko thoda aur khoobsurat bana dete hain.\nAaj tumhara din hai, aur maine tumhare liye sirf ek wish nahi… ek poora chhota sa digital jahaan banaya hai 💌\n\n🎧 Sound ON rakho, lights dim karo, aur yeh unseal karo:\n{link}\n\n— Always yours, {sender} 💖"
  },
  {
    id: "heartfelt",
    label: "💖 Heartfelt",
    text: "🌸 *Happy Birthday, {name}!* ✨\nHar saal aata hai aur chala jaata hai, par kuch yaadein aur kuch log hamesha dil mein bas jaate hain.\nIs chhote se surprise mein meri taraf se tumhari har muskaan ke liye ek chhota sa thank-you chhupa hai 🥹🕯️\n\n💌 Ek minute sukoon se yahan click karna:\n{link}\n\n— Dil se, {sender} ❤️"
  },
  {
    id: "mystery",
    label: "🕵️ Mystery",
    text: "🤫 *CLASSIFIED BIRTHDAY MAIL — {name} ONLY*\nRule #1: Kholne se pehle ek badi si smile le aao.\nRule #2: Headphones laga lena.\nRule #3: Aakhri slide par ek secret scratch gift tumhara intezaar kar raha hai! 🎁✨\n\n👇 Wax seal todne ke liye tap karo:\n{link}\n\n— Secretly crafted by {sender} ✨"
  },
  {
    id: "bestie",
    label: "🥳 Bestie",
    text: "🚨 *STOP EVERYTHING — IT'S {name}'S DAY!* 🚨\nNormal 'Happy Birthday' text bhejna? Mere rehte hue kabhi nahi! 😎🎂\nCake cut karo, candles blow karo, aur dekho maine tumhare liye kya-kya masti chhupayi hai 🎉🔥\n\n👇 Jaldi se apna VIP surprise kholo:\n{link}\n\n— Your Partner-in-Crime, {sender} 🥂"
  },
  {
    id: "midnight",
    label: "🌙 Midnight",
    text: "🌙 *12:00 AM — A New Chapter Begins, {name}* ✨\nJab poori duniya so rahi ho, tab tumhare liye aasmaan mein ek naya sitara muskuraya hai.\nAaj ki raat sirf wishes, magic aur tumhari khushiyon ke naam 🕯️💫\n\n✨ Apna midnight surprise yahan unseal karo:\n{link}\n\n— Cheering the loudest for you, {sender} 💖"
  },
  {
    id: "aesthetic",
    label: "🌸 Aesthetic",
    text: "✦  *a little corner of the internet, just for {name}*  ✦\nwarm notes • soft melody • favorite memories • one secret gift 🎂\n\nopen slowly & smile a little:\n{link}\n\n— with love, {sender} 🤍"
  }
];

// V10: Full Admin God-Mode Component & Slide Controls
export const DEFAULT_STUDIO_CONFIG = {
  slideOrder: [1, 2, 3, 4, 5, 6, 7, 8],
  enabledSlides: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true },

  // Global UI & Effects
  cursorSparkles: true,
  confettiIntensity: "normal",
  showProgressBar: true,
  showAmbientBtn: true,
  shakeConfetti: true,

  // Slide 1 (Envelope)
  s1Stamp: true,
  s1FromTag: true,
  s1WaxSeal: true,
  s1ShakePeek: true,
  s1TimeGreeting: true,

  // Slide 2 (Dark Room)
  s2Constellation: true,
  s2MoonSecret: true,
  s2Bulb: true,
  s2SleepyTeddy: true,

  // Slide 3 (Party Room)
  s3Balloons: true,
  s3SelfieBooth: true,
  s3GiftBox: true,
  s3FairyLights: true,
  s3Bunny: true,
  balloonCompliments: ["Main Character ✨", "Pure Sunshine ☀️", "100% Legend 🏆"],

  // Slide 4 (Cake)
  s4MicBlow: true,
  s4KnifeSlice: true,

  // Slide 5 (Wish)
  s5Lantern: true,
  s5Stars: true,

  // Slide 6 (Memories)
  s6Filters: true,
  s6Stickers: true,
  s6Upload: true,
  s6Tilt3D: true,

  // Slide 7 (Letter)
  s7InkFlow: true,
  s7WaxSeal: true,

  // Slide 8 (Finale)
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

  // Custom Finale Content
  wheelPrizes: [
    "Free Boba 🧋",
    "Movie Pick 🎬",
    "Big Hug 🤗",
    "Ice Cream 🍦",
    "No Chores 👑",
    "Cake Slice 🍰"
  ],
  jarNotes: [
    "Your laugh literally makes every room 10x brighter. ✨",
    "You have elite main-character energy — never change! 🌟",
    "Thank you for always showing up when it matters most. 💖",
    "Officially the coolest human born on this day. 🏆",
    "Here's to 365 days of slow mornings and big wins! ☀️"
  ]
};
