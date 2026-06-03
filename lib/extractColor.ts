const FALLBACK = "#5B21B6";
const cache = new Map<string, string>();

export async function extractDominantColor(src: string): Promise<string> {
  if (cache.has(src)) return cache.get(src)!;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";

    const done = (color: string) => {
      cache.set(src, color);
      resolve(color);
    };

    img.onload = () => {
      try {
        const w = 60;
        const h = 90;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return done(FALLBACK);
        ctx.drawImage(img, 0, 0, w, h);
        const { data } = ctx.getImageData(0, 0, w, h);

        const buckets = new Map<string, { r: number; g: number; b: number; score: number }>();
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 200) continue;
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          if (max < 35 || min > 235) continue;
          const sat = max - min;
          if (sat < 25) continue;

          const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
          const bucket = buckets.get(key);
          const weight = sat / 255 + max / 510;
          if (bucket) {
            bucket.r += r * weight;
            bucket.g += g * weight;
            bucket.b += b * weight;
            bucket.score += weight;
          } else {
            buckets.set(key, { r: r * weight, g: g * weight, b: b * weight, score: weight });
          }
        }

        if (!buckets.size) return done(FALLBACK);

        let best: { r: number; g: number; b: number; score: number } | null = null;
        for (const v of buckets.values()) {
          if (!best || v.score > best.score) best = v;
        }
        if (!best) return done(FALLBACK);

        let r = Math.round(best.r / best.score);
        let g = Math.round(best.g / best.score);
        let b = Math.round(best.b / best.score);

        // ensure rich/vivid: boost saturation a bit, cap brightness
        const lum = (r + g + b) / 3;
        if (lum > 180) {
          r = Math.round(r * 0.75);
          g = Math.round(g * 0.75);
          b = Math.round(b * 0.75);
        } else if (lum < 50) {
          r = Math.min(255, Math.round(r * 1.6));
          g = Math.min(255, Math.round(g * 1.6));
          b = Math.min(255, Math.round(b * 1.6));
        }

        done(`rgb(${r}, ${g}, ${b})`);
      } catch {
        done(FALLBACK);
      }
    };
    img.onerror = () => done(FALLBACK);
    img.src = src;
  });
}

export function darken(rgb: string, factor: number): string {
  const m = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (!m) return rgb;
  const r = Math.max(0, Math.round(Number(m[1]) * factor));
  const g = Math.max(0, Math.round(Number(m[2]) * factor));
  const b = Math.max(0, Math.round(Number(m[3]) * factor));
  return `rgb(${r}, ${g}, ${b})`;
}

export function withAlpha(rgb: string, alpha: number): string {
  const m = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (!m) return rgb;
  return `rgba(${m[1]}, ${m[2]}, ${m[3]}, ${alpha})`;
}
