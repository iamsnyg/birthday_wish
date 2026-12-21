/**
 * Triggers subtle mobile haptic feedback when supported by the browser.
 * @param {number | number[]} pattern - Vibration duration or pattern in ms.
 */
export function triggerHaptic(pattern = 15) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch {}
}
