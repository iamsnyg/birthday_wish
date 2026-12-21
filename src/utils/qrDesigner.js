import QRCode from "qrcode";

export const QR_PATTERNS = [
  { id: "dots", label: "Polka Dots", icon: "●" },
  { id: "rounded", label: "Squircle", icon: "▢" },
  { id: "diamond", label: "Diamond", icon: "◆" },
  { id: "classic", label: "Classic", icon: "■" }
];

export const QR_COLOR_STYLES = [
  { id: "berry", label: "Berry Rose", from: "#5e112b", to: "#9d174d", eye: "#be185d" },
  { id: "midnight", label: "Midnight", from: "#1e1b4b", to: "#3730a3", eye: "#4f46e5" },
  { id: "forest", label: "Emerald", from: "#064e3b", to: "#047857", eye: "#059669" },
  { id: "charcoal", label: "Classic Ink", from: "#18181b", to: "#27272a", eye: "#18181b" }
];

export const QR_EMBLEMS = [
  { id: "🎂", label: "Cake" },
  { id: "💖", label: "Heart" },
  { id: "✨", label: "Sparkle" },
  { id: "", label: "Clean" }
];

function isFinderModule(row, col, size) {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= size - 7;
  const inBottomLeft = row >= size - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function drawFinderEye(ctx, x, y, cellSize, outerColor, innerColor, pattern) {
  const boxSize = 7 * cellSize;
  const outerRadius = pattern === "classic" ? 0 : cellSize * 1.65;
  const innerRadius = pattern === "classic" ? 0 : cellSize * 0.9;

  // Outer 7x7 ring
  ctx.fillStyle = outerColor;
  ctx.beginPath();
  ctx.roundRect(x, y, boxSize, boxSize, outerRadius);
  ctx.fill();

  // White 5x5 cutout
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(
    x + cellSize,
    y + cellSize,
    5 * cellSize,
    5 * cellSize,
    pattern === "classic" ? 0 : cellSize * 1.1
  );
  ctx.fill();

  // Inner 3x3 eye
  ctx.fillStyle = innerColor;
  ctx.beginPath();
  ctx.roundRect(
    x + 2 * cellSize,
    y + 2 * cellSize,
    3 * cellSize,
    3 * cellSize,
    innerRadius
  );
  ctx.fill();
}

/**
 * Renders a scannable, high-ECC (Level H) custom-patterned QR code onto a canvas.
 */
export function renderDesignerQrToCanvas(
  canvas,
  text,
  {
    size = 480,
    pattern = "dots",
    colorStyle = "berry",
    emblem = "🎂"
  } = {}
) {
  if (!canvas || !text) return false;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  canvas.width = size;
  canvas.height = size;

  let qr;
  try {
    qr = QRCode.create(text, { errorCorrectionLevel: "H" });
  } catch {
    qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  }

  const modules = qr.modules;
  const count = modules.size;
  const quietModules = 3;
  const totalModules = count + quietModules * 2;
  const cellSize = size / totalModules;
  const offset = quietModules * cellSize;

  // Pure white background for maximum camera contrast
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);

  const palette = QR_COLOR_STYLES.find((c) => c.id === colorStyle) || QR_COLOR_STYLES[0];
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, palette.from);
  grad.addColorStop(1, palette.to);

  // Safe center emblem zone (<= 17% of QR matrix so ECC-H easily recovers)
  const hasEmblem = Boolean(emblem);
  const centerIdx = (count - 1) / 2;
  const clearRadiusModules = hasEmblem ? Math.max(2.2, count * 0.085) : 0;

  ctx.fillStyle = grad;

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!modules.get(r, c)) continue;
      if (isFinderModule(r, c, count)) continue;

      if (hasEmblem) {
        const dr = r - centerIdx;
        const dc = c - centerIdx;
        if (Math.hypot(dr, dc) <= clearRadiusModules) continue;
      }

      const x = offset + c * cellSize;
      const y = offset + r * cellSize;

      if (pattern === "dots") {
        ctx.beginPath();
        ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize * 0.43, 0, Math.PI * 2);
        ctx.fill();
      } else if (pattern === "rounded") {
        const pad = cellSize * 0.08;
        ctx.beginPath();
        ctx.roundRect(
          x + pad,
          y + pad,
          cellSize - pad * 2,
          cellSize - pad * 2,
          cellSize * 0.34
        );
        ctx.fill();
      } else if (pattern === "diamond") {
        const cx = x + cellSize / 2;
        const cy = y + cellSize / 2;
        const rad = cellSize * 0.47;
        ctx.beginPath();
        ctx.moveTo(cx, cy - rad);
        ctx.lineTo(cx + rad, cy);
        ctx.lineTo(cx, cy + rad);
        ctx.lineTo(cx - rad, cy);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(x, y, cellSize + 0.35, cellSize + 0.35);
      }
    }
  }

  // Draw the 3 corner finder eyes
  drawFinderEye(ctx, offset, offset, cellSize, palette.from, palette.eye, pattern);
  drawFinderEye(
    ctx,
    offset + (count - 7) * cellSize,
    offset,
    cellSize,
    palette.from,
    palette.eye,
    pattern
  );
  drawFinderEye(
    ctx,
    offset,
    offset + (count - 7) * cellSize,
    cellSize,
    palette.from,
    palette.eye,
    pattern
  );

  // Draw subtle center emblem badge
  if (hasEmblem) {
    const badgeRadius = clearRadiusModules * cellSize * 0.92;
    const cx = size / 2;
    const cy = size / 2;

    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, badgeRadius + 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = palette.eye;
    ctx.lineWidth = Math.max(2, size * 0.005);
    ctx.beginPath();
    ctx.arc(cx, cy, badgeRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = `${Math.round(badgeRadius * 1.18)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emblem, cx, cy + 1);
    ctx.restore();
  }

  return true;
}

/**
 * Generates a high-resolution Designer Invitation Card PNG with the custom QR code.
 */
export function downloadDesignerQrCard({
  text,
  recipientName,
  senderName,
  birthdayDate,
  accentColor = "#e56b81",
  tintBg = "#fce7f3",
  pattern = "dots",
  colorStyle = "berry",
  emblem = "🎂"
}) {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Soft gradient backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 720, 960);
  bgGrad.addColorStop(0, "#fffdf9");
  bgGrad.addColorStop(0.55, tintBg);
  bgGrad.addColorStop(1, "#f3e8ff");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 720, 960);

  // Subtle decorative confetti dots
  const dotColors = [accentColor, "#ffd166", "#a78bfa", "#f472b6"];
  for (let i = 0; i < 24; i++) {
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = dotColors[i % dotColors.length];
    const dx = ((i * 193) % 660) + 30;
    const dy = ((i * 271) % 900) + 30;
    ctx.beginPath();
    ctx.arc(dx, dy, 4 + (i % 4) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Outer card frame
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(44, 44, 632, 872, 40);
  ctx.fill();
  ctx.stroke();

  // Inner delicate dashed frame
  ctx.save();
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.roundRect(62, 62, 596, 836, 30);
  ctx.stroke();
  ctx.restore();

  // Header badge
  ctx.fillStyle = tintBg;
  ctx.beginPath();
  ctx.roundRect(210, 95, 300, 38, 19);
  ctx.fill();

  ctx.fillStyle = accentColor;
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("✨ BIRTHDAY INVITATION ✨", 360, 120);

  // Title
  ctx.fillStyle = "#38282e";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText(`For ${recipientName}`, 360, 186);

  ctx.fillStyle = "#7c676e";
  ctx.font = "italic 22px Georgia, serif";
  ctx.fillText(`With love from ${senderName} • ${birthdayDate}`, 360, 224);

  // QR Container
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(140, 265, 440, 440, 32);
  ctx.fill();
  ctx.stroke();

  const qrCanvas = document.createElement("canvas");
  renderDesignerQrToCanvas(qrCanvas, text, {
    size: 400,
    pattern,
    colorStyle,
    emblem
  });
  ctx.drawImage(qrCanvas, 160, 285, 400, 400);

  // Scan instruction pill
  ctx.fillStyle = tintBg;
  ctx.beginPath();
  ctx.roundRect(130, 745, 460, 56, 28);
  ctx.fill();

  ctx.fillStyle = "#38282e";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("📱 Scan with phone camera to open link", 360, 780);

  // Footer
  ctx.fillStyle = accentColor;
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillText("Tap the link that pops up to unwrap your gift 🎁", 360, 845);

  const link = document.createElement("a");
  link.download = `birthday-invite-${recipientName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
