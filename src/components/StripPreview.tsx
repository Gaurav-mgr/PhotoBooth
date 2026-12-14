import type { RefObject } from "react";

interface StripPreviewProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  full: boolean;
  busy: boolean;
  message: string;
  onSave: (pair: boolean) => void;
}

export function StripPreview({
  canvasRef,
  full,
  busy,
  message,
  onSave,
}: StripPreviewProps) {
  return (
    <aside>
      <canvas ref={canvasRef} />
      <div className="row">
        <button
          type="button"
          className="go"
          disabled={!full || busy}
          onClick={() => onSave(false)}
        >
          Save strip
        </button>
        <button
          type="button"
          disabled={!full || busy}
          onClick={() => onSave(true)}
        >
          Save print pair
        </button>
      </div>
      <p role="status" style={{ textAlign: "center" }}>
        {message}
      </p>
    </aside>
  );
}