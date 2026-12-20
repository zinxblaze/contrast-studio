(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ContrastStudio = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function parseHex(input) {
    if (typeof input !== "string") throw new TypeError("Color must be a string.");
    const value = input.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(value)) {
      return value.split("").map((part) => parseInt(part + part, 16));
    }
    if (/^[0-9a-fA-F]{6}$/.test(value)) {
      return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16));
    }
    throw new Error("Use a 3-digit or 6-digit hexadecimal color, such as #fff or #123456.");
  }

  function linearize(channel) {
    const normalized = channel / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : Math.pow((normalized + 0.055) / 1.055, 2.4);
  }

  function relativeLuminance(color) {
    const [red, green, blue] = Array.isArray(color) ? color : parseHex(color);
    return 0.2126 * linearize(red) + 0.7152 * linearize(green) + 0.0722 * linearize(blue);
  }

  function contrastRatio(first, second) {
    const a = relativeLuminance(first);
    const b = relativeLuminance(second);
    const lighter = Math.max(a, b);
    const darker = Math.min(a, b);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function evaluate(first, second) {
    const ratio = contrastRatio(first, second);
    return {
      ratio,
      aaNormal: ratio >= 4.5,
      aaLarge: ratio >= 3,
      aaaNormal: ratio >= 7,
      aaaLarge: ratio >= 4.5,
    };
  }

  function suggestForeground(first, second) {
    const original = parseHex(first);
    const background = parseHex(second);
    // Compare both ramps in sRGB and keep the smaller RGB distance.
    let best = null;
    let distance = Infinity;
    for (const target of [0, 255]) {
      for (let step = 0; step <= 255; step++) {
        const rgb = original.map(c => Math.round(c + (target - c) * step / 255));
        if (contrastRatio(rgb, background) < 4.5) continue;
        const delta = rgb.reduce((sum, c, i) => sum + (c - original[i]) ** 2, 0);
        if (delta < distance) {
          distance = delta;
          best = "#" + rgb.map(c => c.toString(16).padStart(2, "0")).join("");
        }
        break;
      }
    }
    return best;
  }

  return { suggestForeground, parseHex, relativeLuminance, contrastRatio, evaluate };
});
