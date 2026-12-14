import React from "react";
import { OptionPicker } from "./OptionPicker";
import type {
  BoothOptions,
  ColorName,
  FilterName,
  FrameName,
  ShotCount,
  ThemeName,
} from "./photobooth.types";
import {
  COLORS,
  FILTERS,
  FRAMES,
  SHOT_COUNTS,
  THEMES,
} from "./photobooth.types";

interface BoothControlsProps {
  options: BoothOptions;
  busy: boolean;
  onSelectCount: (count: ShotCount) => void;
  onPatch: (patch: Partial<BoothOptions>) => void;
}

const FILTER_NAMES = Object.keys(FILTERS) as FilterName[];
const COLOR_NAMES = Object.keys(COLORS) as ColorName[];
const THEME_NAMES = Object.keys(THEMES) as ThemeName[];

export function BoothControls({
  options,
  busy,
  onSelectCount,
  onPatch,
}: BoothControlsProps) {
  return (
    <>
      <OptionPicker<ShotCount>
        label="Photos"
        items={SHOT_COUNTS}
        value={options.count}
        disabled={busy}
        onChange={onSelectCount}
      />
      <OptionPicker<FilterName>
        label="Filter"
        items={FILTER_NAMES}
        value={options.filter}
        onChange={(filter) => onPatch({ filter })}
      />
      <OptionPicker<ColorName>
        label="Strip color"
        items={COLOR_NAMES}
        value={options.color}
        onChange={(color) => onPatch({ color })}
      />
      <OptionPicker<ThemeName>
        label="Strip theme"
        items={THEME_NAMES}
        value={options.theme}
        onChange={(theme) => onPatch({ theme })}
      />
      <OptionPicker<FrameName>
        label="Frame"
        items={FRAMES}
        value={options.frame}
        onChange={(frame) => onPatch({ frame })}
      />

      <input
        type="text"
        aria-label="Caption"
        maxLength={28}
        value={options.caption}
        onChange={(e) => onPatch({ caption: e.target.value })}
      />

      <label className="label">
        <input
          type="checkbox"
          checked={options.date}
          onChange={(e) => onPatch({ date: e.target.checked })}
        />{" "}
        Print the date
      </label>
    </>
  );
}