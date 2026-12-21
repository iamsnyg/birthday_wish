# 🎂 Little Birthday Surprise

An interactive, customizable **8-slide birthday surprise web app** built with **Next.js 16 (App Router)**, **React 19**, and **Tailwind CSS v4**. Create a personalized birthday experience with music, custom themes, Polaroid memories, voice greetings, a 3-tier cake-cutting ritual, and shareable short links + designer QR codes.

---

## ✨ Features

### 🎁 8 Interactive Slides (+ Countdown Gate)
1. **Envelope (`Screen1Envelope`)** — 3D mouse-tilt envelope, interactive wax seal, vintage air-mail stamp, dynamic time-of-day greeting, `"Shake to peek inside"`, and Web Audio paper-rustle sound.
2. **Dark Room (`Screen2DarkRoom`)** — Hanging vintage Edison bulb, sleeping moon secret Easter egg, interactive constellation sky, and hidden firefly catcher mini-game (`3/3`).
3. **Party Room (`Screen3PartyRoom`)** — 24 beat-reactive fairy lights, interactive pop balloons with custom compliments, 2-tap gift box pop, teddy hug Easter egg, and live webcam Party Selfie Booth.
4. **3-Tier Cake Cutting (`Screen4CakeCutting`)** — Multiple cake flavors (`strawberry`, `chocolate`, `vanilla`), custom topper text, 1-by-1 candle click & microphone blow-out, plus 1:1 finger-drag / click cake slicing.
5. **Make a Wish (`Screen5MakeWish`)** — Rising wish stars, interactive sky lantern wish sender, and downloadable **Wish Certificate PNG**.
6. **Memories (`Screen6Memories`)** — 2–6 customizable Polaroid cards with 3D hover tilt, corner stickers, photo filters (`Natural`, `Warm Glow`, `Vintage`), client-side image compression, crop focus (`Top`/`Center`/`Bottom`), and fullscreen lightbox.
7. **Personal Letter (`Screen7Letter`)** — Progressive ink-flow reveal, wax seal, `"Open When..."` mini notes, and voice greeting player with automatic background music ducking.
8. **Grand Finale (`Screen8Finale` & `FinaleExtrasModal`)** —
   - Tap-to-launch fireworks & floating balloons
   - Golden scratch-off gift (`Voucher`, `Copyable Code`, or `Playlist/Link`) with `CLAIMED ✓` stamp
   - **Exports:** Classic Keepsake PNG, 9:16 Instagram Story PNG, *The Birthday Times* Newspaper Cover PNG, Golden Boarding Pass PNG, and Time Capsule Lockbox PNG
   - **Bonus Magic:** 3-tap Fortune Cookie, Spin the Birthday Wheel, Jar of Smiles (`Sweet` / `Roast` mode), Spinning Vinyl Mixtape, and Handwritten Doodle Pad
- **Countdown Gate (`CountdownGate`)** — Optional unlock timer with rotating sneak-peek hints, 8-bubble stress-buster pop, and `.ics` calendar reminder download.

### 🛠️ Admin Craft Studio (`⚙️ Admin` or `?admin=1`)
- **Details (`📝`)** — Occasion quick presets, recipient/sender/date, letter editor with undo/redo, gift reveal type (`Voucher`/`Code`/`Link`), countdown gate, and optional 4-digit Admin PIN lock.
- **Controls (`🧩`)** — Master slide ON/OFF & `↑ / ↓` reordering, 1-click flow presets (`Full 8-Slide`, `Quick 3-Slide`, `Letter & Photos`), global effect toggles (`Cursor Sparkles`, `Confetti Intensity`, `Progress Bar`, `Ambience`, `Shake-to-Confetti`), per-slide widget toggles, and custom editors for balloon compliments, wheel prizes, and jar notes.
- **Audio (`🎵`)** — Built-in Web Audio Music Box melodies, ambient soundscapes (`Rain` / `Cozy`), voice greeting recorder, and custom MP3 uploader with flexible clip duration (`30s`, `60s`, `1m 30s`, `2m`, `Full`, `Custom`).
- **Theme (`🎨`)** — 11 visual themes (`Pastel Blush`, `Lavender Dream`, `Sunset Peach`, `Mint Fresh`, `Midnight Sky`, `Northern Lights`, `Retro 90s`, `Cotton Candy`, `Velvet Rose`, `Ocean Breeze`, `Autumn Maple`) + 6 typography moods + ink colors.
- **Media (`🧸`)** — Character picker and Polaroid manager (add/remove/reorder/crop).
- **Share (`💖`)** — Auto-shortened `/w/[id]` links (with `CompressionStream` `z_...` hash fallback), multi-line creative WhatsApp invite composer, Designer QR Code canvas (`dots`, `rounded`, `diamond`, `classic` + emblems) with PNG export, multi-wish profile manager, and `.json` project backup export/import.

---

## 📁 Project Structure

```text
src/
├── app/
│   ├── api/wish/route.js        # Short-link store API (POST/GET)
│   ├── w/[id]/route.js          # Short-link redirect (/w/[id] -> /#<hash>)
│   ├── opengraph-image.js       # Offline-safe OpenGraph social preview banner
│   ├── globals.css              # Themes, animations, and responsive styles
│   ├── layout.js                # Root layout & Google Fonts
│   └── page.js                  # Main app orchestrator & state
├── components/
│   ├── admin/
│   │   ├── AdminStudio.jsx      # Craft Studio sidebar & live preview controls
│   │   └── ControlsTab.jsx      # Slide & component god-mode toggles
│   ├── effects/
│   │   └── CursorSparkles.jsx   # Global cursor sparkle trail canvas
│   └── screens/
│       ├── CountdownGate.jsx    # Unlock timer, hints, bubble pop, .ics export
│       ├── Screen1Envelope.jsx  # Slide 1: Envelope & wax seal
│       ├── Screen2DarkRoom.jsx  # Slide 2: Edison bulb, moon, constellation & fireflies
│       ├── Screen3PartyRoom.jsx # Slide 3: Fairy lights, balloons, gift & selfie booth
│       ├── Screen4CakeCutting.jsx # Slide 4: 3-tier cake, candles & knife slice
│       ├── Screen5MakeWish.jsx  # Slide 5: Wish stars, sky lantern & certificate
│       ├── Screen6Memories.jsx  # Slide 6: 3D tilt Polaroids & lightbox
│       ├── Screen7Letter.jsx    # Slide 7: Ink-flow letter, Open When & voice note
│       ├── Screen8Finale.jsx    # Slide 8: Scratch gift, fireworks & keepsake exports
│       └── FinaleExtrasModal.jsx # Wheel, Jar of Smiles/Roast, Vinyl & Doodle pad
├── constants/
│   └── birthdayConfig.js        # Themes, melodies, presets, invite templates & defaults
└── utils/
    ├── finaleExports.js         # Newspaper, Time Capsule, Wish Certificate & Boarding Pass
    ├── haptics.js               # Mobile vibration helper
    ├── imageCompress.js         # Client-side Polaroid WebP/JPEG compression
    ├── musicBox.js              # Web Audio synthesizer, soundscapes & SFX
    ├── qrDesigner.js            # High-ECC styled QR code canvas renderer
    ├── shareCodec.js            # Deflate-raw / base64url hash encoder & decoder
    └── wishStore.js             # Short-link store helper
```

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Lint check
npm run lint

# Production build
npm run build
```

Open [http://localhost:3000](http://localhost:3000) to view the app, and click **⚙️ Admin** (or visit `http://localhost:3000/?admin=1`) to customize and share a birthday surprise.

> **Note on Sharing:**
> - Short links (`/w/[id]`) use `src/utils/wishStore.js` (in-memory + OS temp disk for local/Node servers). For permanent serverless links on Vercel, plug in Vercel KV / Upstash Redis / Supabase.
> - WhatsApp only turns public `https://` URLs (or deployed domains) into clickable links — `http://localhost:3000` appears as plain text in WhatsApp until deployed or configured with a custom host.
