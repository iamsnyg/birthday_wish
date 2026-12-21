/**
 * Generates and downloads a retro-cute "THE {NAME} TIMES" birthday newspaper front page PNG.
 */
export async function downloadNewspaperCover({
  recipientName,
  senderName,
  birthdayDate,
  polaroidPhotos,
  selectedTeddyImg
}) {
  const W = 720;
  const H = 960;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Vintage newsprint background
  ctx.fillStyle = "#f7f1e3";
  ctx.fillRect(0, 0, W, H);

  // Outer border
  ctx.strokeStyle = "#2c221e";
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  // Masthead
  ctx.fillStyle = "#2c221e";
  ctx.font = "bold 46px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`THE ${(recipientName || "BIRTHDAY").toUpperCase()} TIMES`, W / 2, 95);

  ctx.strokeStyle = "#2c221e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 115);
  ctx.lineTo(W - 48, 115);
  ctx.moveTo(48, 146);
  ctx.lineTo(W - 48, 146);
  ctx.stroke();

  ctx.font = "italic 15px Georgia, serif";
  ctx.fillText(
    `SPECIAL EDITION  •  ${(birthdayDate || "TODAY").toUpperCase()}  •  WEATHER: 100% CHANCE OF CAKE 🎂`,
    W / 2,
    136
  );

  // Headline
  ctx.font = "bold 32px Georgia, serif";
  ctx.fillStyle = "#b91c1c";
  ctx.fillText("BREAKING: LOCAL LEGEND CELEBRATES!", W / 2, 198);

  // Front Page Photo
  const heroSrc = polaroidPhotos?.[0]?.customSrc || selectedTeddyImg || "/teddy-gift1.webp";
  const img = await new Promise((resolve) => {
    const el = new window.Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = () => resolve(null);
    el.src = heroSrc;
  });

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(150, 224, 420, 360);
  ctx.strokeStyle = "#2c221e";
  ctx.lineWidth = 2;
  ctx.strokeRect(150, 224, 420, 360);
  if (img) {
    ctx.drawImage(img, 162, 236, 396, 310);
  }
  ctx.fillStyle = "#2c221e";
  ctx.font = "italic 16px Georgia, serif";
  ctx.fillText(polaroidPhotos?.[0]?.caption || "Official Birthday Portrait", W / 2, 572);

  // Editorial Columns
  ctx.textAlign = "left";
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillText("EDITORIAL NOTE:", 56, 635);

  ctx.font = "18px Georgia, serif";
  ctx.fillStyle = "#3f322c";
  const note = `Sources close to ${recipientName} confirm another iconic year ahead, filled with slow mornings, loud laughs, and unforgettable memories. — Reported by ${senderName}`;
  const words = note.split(" ");
  let line = "";
  let y = 668;
  for (const w of words) {
    const test = line + w + " ";
    if (ctx.measureText(test).width > 608) {
      ctx.fillText(line.trim(), 56, y);
      line = w + " ";
      y += 28;
    } else {
      line = test;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), 56, y);

  // Footer Stamp
  ctx.textAlign = "center";
  ctx.fillStyle = "#2c221e";
  ctx.font = "bold 14px monospace";
  ctx.fillText("★ CERTIFIED ICONIC EDITION ★", W / 2, 895);

  const a = document.createElement("a");
  a.download = `the-${recipientName}-times.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}

/**
 * Generates and downloads a "Birthday Time Capsule" receipt PNG for next year.
 */
export function downloadTimeCapsuleReceipt({ recipientName, futureNote, birthdayDate }) {
  const W = 640;
  const H = 460;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#1e1b4b");
  grad.addColorStop(1, "#312e81");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, W - 44, H - 44);

  ctx.fillStyle = "#fde047";
  ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("🕰️ BIRTHDAY TIME CAPSULE", W / 2, 72);

  ctx.fillStyle = "#e0e7ff";
  ctx.font = "14px sans-serif";
  ctx.fillText(`Sealed by ${recipientName} on ${birthdayDate || "Birthday"} • Open Next Year!`, W / 2, 102);

  ctx.fillStyle = "rgba(255,255,255,0.1)";
  ctx.beginPath();
  ctx.roundRect(54, 132, W - 108, 220, 18);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "italic 20px Georgia, serif";
  const words = (futureNote || "To my future self: I hope you're smiling!").split(" ");
  let line = "";
  let y = 182;
  for (const w of words) {
    const test = line + w + " ";
    if (ctx.measureText(test).width > W - 150) {
      ctx.fillText(line.trim(), W / 2, y);
      line = w + " ";
      y += 32;
    } else {
      line = test;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), W / 2, y);

  ctx.fillStyle = "#fde047";
  ctx.font = "bold 13px monospace";
  ctx.fillText("🔒 SEALED WITH STARLIGHT ✨", W / 2, 405);

  const a = document.createElement("a");
  a.download = `time-capsule-${recipientName}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}

/**
 * Generates and downloads a "Birthday Wish Certificate" PNG on Slide 5.
 */
export function downloadWishCertificate({ recipientName = "Friend", wishText = "" }) {
  const W = 720;
  const H = 500;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#fffdf9");
  grad.addColorStop(1, "#fce7f3");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.strokeStyle = "#fbcfe8";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(34, 34, W - 68, H - 68);

  ctx.textAlign = "center";
  ctx.fillStyle = "#b45309";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("✦ OFFICIAL STARLIGHT REGISTRY ✦", W / 2, 78);

  ctx.fillStyle = "#38282e";
  ctx.font = "bold 36px Georgia, serif";
  ctx.fillText("Certificate of Birthday Wish", W / 2, 128);

  ctx.fillStyle = "#e56b81";
  ctx.font = "italic 22px Georgia, serif";
  ctx.fillText(`Awarded to ${recipientName}`, W / 2, 174);

  ctx.fillStyle = "#4c393f";
  ctx.font = "italic 20px Georgia, serif";
  const text = wishText.trim() || "A secret wish sent to the stars tonight ✨";
  ctx.fillText(`"${text.slice(0, 56)}"`, W / 2, 248);

  ctx.fillStyle = "#7c676e";
  ctx.font = "14px monospace";
  ctx.fillText(`STAR-ID: BDAY-${(recipientName.length * 137) % 9999} • STATUS: GRANTED SOON ✨`, W / 2, 345);

  ctx.fillStyle = "#e11d48";
  ctx.beginPath();
  ctx.arc(W / 2, 415, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("♥", W / 2, 421);

  const a = document.createElement("a");
  a.download = `wish-certificate-${recipientName}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}

/**
 * Generates and downloads a retro Golden Birthday Boarding Pass PNG on Slide 8.
 */
export function downloadBoardingPass({
  recipientName = "Friend",
  senderName = "Someone",
  birthdayDate = "Special Day",
  giftVoucherText = ""
}) {
  const W = 820;
  const H = 360;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#fffbeb";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#e56b81";
  ctx.fillRect(0, 0, W, 68);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("✈️ BIRTHDAY AIRLINES — FIRST CLASS", 32, 43);

  ctx.textAlign = "right";
  ctx.font = "bold 16px monospace";
  ctx.fillText("FLIGHT: BDAY-2026", W - 32, 42);

  // Dashed tear line
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(580, 78);
  ctx.lineTo(580, H - 18);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = "left";
  ctx.fillStyle = "#92400e";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("PASSENGER", 36, 112);
  ctx.fillText("DATE", 320, 112);
  ctx.fillText("DESTINATION", 36, 198);
  ctx.fillText("INCLUDED TREAT", 36, 272);

  ctx.fillStyle = "#38282e";
  ctx.font = "bold 26px Georgia, serif";
  ctx.fillText(recipientName, 36, 144);
  ctx.fillText(birthdayDate || "Today", 320, 144);
  ctx.fillText("PURE HAPPINESS & CAKE 🎂", 36, 228);

  ctx.font = "bold 18px sans-serif";
  ctx.fillStyle = "#be185d";
  ctx.fillText((giftVoucherText || "1 Unlimited Birthday Smile").slice(0, 44), 36, 302);

  ctx.textAlign = "center";
  ctx.fillStyle = "#78350f";
  ctx.font = "bold 14px monospace";
  ctx.fillText("BOARDING PASS", 700, 130);
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillStyle = "#e56b81";
  ctx.fillText(`From ${senderName}`, 700, 195);
  ctx.fillStyle = "#38282e";
  ctx.font = "bold 16px monospace";
  ctx.fillText("SEAT: 1A (VIP)", 700, 260);

  const a = document.createElement("a");
  a.download = `boarding-pass-${recipientName}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}
