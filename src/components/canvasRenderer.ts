import type {
  FilterTuple,
  ShotCount,
  ShotSource,
  BoothOptions,
} from "./photobooth.types";
import {
  COLORS,
  FILTERS,
  THEMES,
} from "./photobooth.types";

export function sizeFor(count: ShotCount): [width: number, height: number] {
  if (count === 1) return [540, 540];
  if (count === 3) return [540, 515];
  return [540, 380];
}

export function crop(
  src: ShotSource,
  sw: number,
  sh: number,
  w: number,
  h: number,
  mirror = false
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  if (!x) return c;

  const s = Math.max(w / sw, h / sh);
  if (mirror) {
    x.translate(w, 0);
    x.scale(-1, 1);
  }
  x.drawImage(src, (w - sw * s) / 2, (h - sh * s) / 2, sw * s, sh * s);
  return c;
}

export function applyFilter(
  c: HTMLCanvasElement,
  [g, s, sat, con, bri, dr, dg, db]: FilterTuple
): HTMLCanvasElement {
  const x = c.getContext("2d");
  if (!x) return c;

  const d = x.getImageData(0, 0, c.width, c.height);
  const p = d.data;

  for (let i = 0; i < p.length; i += 4) {
    let r = p[i];
    let gr = p[i + 1];
    let b = p[i + 2];

    const l = 0.3 * r + 0.59 * gr + 0.11 * b;
    const k = sat * (1 - g);
    r = l + (r - l) * k;
    gr = l + (gr - l) * k;
    b = l + (b - l) * k;

    const sr = 0.39 * r + 0.77 * gr + 0.19 * b;
    const sg = 0.35 * r + 0.69 * gr + 0.17 * b;
    const sb = 0.27 * r + 0.53 * gr + 0.13 * b;

    r += (sr - r) * s;
    gr += (sg - gr) * s;
    b += (sb - b) * s;

    p[i] = ((r - 128) * con + 128) * bri + dr;
    p[i + 1] = ((gr - 128) * con + 128) * bri + dg;
    p[i + 2] = ((b - 128) * con + 128) * bri + db;
  }

  x.putImageData(d, 0, 0);
  return c;
}

export function renderStrip(canvas: HTMLCanvasElement | null, options: BoothOptions): void {
  if (!canvas) return;
  const x = canvas.getContext("2d");
  if (!x) return;

  const { shots, count, filter, color, theme, frame, caption, date } = options;
  const [w, h] = sizeFor(count);
  const [bg, fg] = COLORS[color];
  const pad = frame === "Polaroid" ? 14 : 0;
  const bottom = frame === "Polaroid" ? 44 : 0;

  canvas.width = 600;
  canvas.height = count > 2 ? 1800 : 30 + count * h + (count - 1) * 24 + 178;

  x.fillStyle = bg;
  x.fillRect(0, 0, 600, canvas.height);
  x.textAlign = "center";

  for (let i = 0; i < count; i++) {
    const y = 30 + i * (h + 24);
    const iw = w - pad * 2;
    const ih = h - pad - (bottom || pad);

    if (pad) {
      x.fillStyle = "#fdfcf8";
      x.fillRect(30, y, w, h);
    }

    x.save();
    x.beginPath();
    const radius = frame === "Rounded" ? 36 : frame === "Arch" ? [220, 220, 0, 0] : 0;
    if (typeof x.roundRect === "function") {
      x.roundRect(30 + pad, y + pad, iw, ih, radius);
    } else {
      x.rect(30 + pad, y + pad, iw, ih);
    }
    x.clip();

    const shot = shots[i];
    if (shot) {
      const filtered = applyFilter(crop(shot, shot.width, shot.height, iw, ih), FILTERS[filter]);
      x.drawImage(filtered, 30 + pad, y + pad);
    } else {
      x.fillStyle = "#88888844";
      x.fillRect(30, y, w, h);
    }
    x.restore();

    if (frame === "Outline") {
      x.strokeStyle = fg;
      x.lineWidth = 4;
      x.strokeRect(20, y - 10, w + 20, h + 20);
    }
  }

  x.fillStyle = fg;
  const mark = THEMES[theme];
  if (mark === "film") {
    for (let y = 12; y < canvas.height; y += 44) {
      x.fillRect(7, y, 14, 22);
      x.fillRect(579, y, 14, 22);
    }
  } else if (mark) {
    for (let i = 0, y = 24; y < canvas.height; i++, y += 92) {
      x.font = `${i % 2 ? 22 : 32}px serif`;
      x.fillText(mark, i % 2 ? 585 : 15, y);
      x.fillText(mark, i % 2 ? 15 : 585, y + 46);
    }
  }

  x.font = "italic 44px 'Instrument Serif', serif";
  x.fillText(caption, 300, canvas.height - 88, 520);

  if (date) {
    x.font = "22px 'Inter', sans-serif";
    x.fillText(new Date().toLocaleDateString(), 300, canvas.height - 44);
  }
}