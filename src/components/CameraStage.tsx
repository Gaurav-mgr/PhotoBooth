import React from "react";
import type { RefObject } from "react";
import type { FilterTuple } from "./photobooth.types";

interface CameraStageProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  width: number;
  height: number;
  live: boolean;
  mirror: boolean;
  timer: number | null;
  busy: boolean;
  full: boolean;
  filterTuple: FilterTuple;
  onStartCamera: () => void;
  onCapture: () => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleMirror: () => void;
  onReset: () => void;
}

export function CameraStage({
  videoRef,
  width,
  height,
  live,
  mirror,
  timer,
  busy,
  full,
  filterTuple,
  onStartCamera,
  onCapture,
  onUpload,
  onToggleMirror,
  onReset,
}: CameraStageProps) {
  const [g, s, sat, con, bri] = filterTuple;

  return (
    <div className="glass">
      <div className="screen" style={{ aspectRatio: `${width}/${height}` }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            transform: mirror ? "scaleX(-1)" : "none",
            filter: `grayscale(${g}) sepia(${s}) saturate(${sat}) contrast(${con}) brightness(${bri})`,
          }}
        />
        <div className="over" style={{ fontSize: timer ? 88 : 15 }}>
          {timer ?? (!live && "Start the camera or upload photos.")}
        </div>
      </div>

      <div className="row">
        {live ? (
          <button type="button" className="go" disabled={busy} onClick={onCapture}>
            {full ? "Retake" : "Take photos"}
          </button>
        ) : (
          <button type="button" className="go" onClick={onStartCamera}>
            Start camera
          </button>
        )}

        <label className="file">
          Upload
          <input type="file" accept="image/*" multiple disabled={busy} onChange={onUpload} />
        </label>

        <button type="button" aria-pressed={mirror} onClick={onToggleMirror}>
          Mirror {mirror ? "on" : "off"}
        </button>

        <button type="button" onClick={onReset}>
          Reset
        </button>
      </div>
    </div>
  );
}