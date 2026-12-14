export type FilterName =
  | "None"
  | "Clean"
  | "Romantic"
  | "Mono"
  | "Noir"
  | "Sepia"
  | "Fade"
  | "Sunset"
  | "Peach"
  | "Arctic"
  | "Mint"
  | "Vintage"
  | "90s"
  | "Dreamy"
  | "Matte";

export type ColorName =
  | "White"
  | "Cream"
  | "Black"
  | "Blush"
  | "Sage"
  | "Sky"
  | "Lilac"
  | "Cherry";

export type ThemeName = "Plain" | "Hearts" | "Stars" | "Flowers" | "Sparkle" | "Film";
export type FrameName = "Square" | "Rounded" | "Arch" | "Outline" | "Polaroid";
export type ShotCount = 1 | 2 | 3 | 4;

// [grayscale, sepia, saturation, contrast, brightness, redShift, greenShift, blueShift]
export type FilterTuple = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

export type ShotSource = HTMLCanvasElement | HTMLVideoElement | ImageBitmap;

export interface BoothOptions {
  shots: HTMLCanvasElement[];
  count: ShotCount;
  filter: FilterName;
  color: ColorName;
  theme: ThemeName;
  frame: FrameName;
  caption: string;
  date: boolean;
}

export const FILTERS: Record<FilterName, FilterTuple> = {
  None: [0, 0, 1, 1, 1, 0, 0, 0],
  Clean: [0, 0, 1.08, 1.05, 1.07, 0, 0, 0],
  Romantic: [0, 0.2, 1.05, 0.95, 1.07, 14, -2, 5],
  Mono: [1, 0, 1, 1, 1, 0, 0, 0],
  Noir: [1, 0, 1, 1.4, 0.9, 0, 0, 0],
  Sepia: [0, 0.9, 1, 1, 1, 0, 0, 0],
  Fade: [0, 0.15, 0.8, 0.8, 1.1, 6, 4, 8],
  Sunset: [0, 0.2, 1.25, 1.05, 1, 22, 0, -18],
  Peach: [0, 0.1, 1, 0.95, 1.08, 20, 6, 0],
  Arctic: [0, 0, 0.85, 1.05, 1.05, -14, 2, 22],
  Mint: [0, 0, 0.95, 1, 1.04, -12, 14, 4],
  Vintage: [0, 0.4, 0.9, 0.9, 1.05, 10, 2, -10],
  "90s": [0, 0.1, 1.35, 1.15, 1, 6, -4, 8],
  Dreamy: [0, 0, 1.1, 0.82, 1.14, 10, 0, 16],
  Matte: [0, 0, 0.85, 0.85, 1, 14, 14, 14],
};

export const COLORS: Record<ColorName, readonly [bg: string, fg: string]> = {
  White: ["#ffffff", "#222222"],
  Cream: ["#f3ead8", "#4a3728"],
  Black: ["#161616", "#f5f5f5"],
  Blush: ["#f4cdd4", "#6b2338"],
  Sage: ["#c5d3bd", "#263a24"],
  Sky: ["#c4dcf0", "#173457"],
  Lilac: ["#d9cdee", "#37245c"],
  Cherry: ["#a3182c", "#fff3e8"],
};

export const THEMES: Record<ThemeName, string> = {
  Plain: "",
  Hearts: "♥",
  Stars: "★",
  Flowers: "✿",
  Sparkle: "✦",
  Film: "film",
};

export const FRAMES: FrameName[] = ["Square", "Rounded", "Arch", "Outline", "Polaroid"];
export const SHOT_COUNTS: ShotCount[] = [1, 2, 3, 4];

export const INITIAL_BOOTH_OPTIONS: BoothOptions = {
  shots: [],
  count: 4,
  filter: "None",
  color: "White",
  theme: "Plain",
  frame: "Square",
  caption: "sweet memories",
  date: true,
};