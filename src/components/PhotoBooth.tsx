import React, { useState, useRef, useEffect } from "react";
import { BoothControls } from "./BoothControls";
import { CameraStage } from "./CameraStage";
import { crop, renderStrip, sizeFor } from "./canvasRenderer";
import type {
  BoothOptions,
  ShotCount,
} from "./photobooth.types";
import {
  FILTERS,
  INITIAL_BOOTH_OPTIONS,
} from "./photobooth.types";
import { StripPreview } from "./StripPreview";

interface DownloadsApi {
  save: (payload: { filename: string; data: Blob | null }) => Promise<void>;
}

interface HostBridge {
  use?: (capability: "downloads") => Promise<DownloadsApi | null | undefined>;
}

declare global {
  interface Window {
    claude?: HostBridge;
  }
}

const CSS = `@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;600&display=swap');
html,body,#root{margin:0;padding:0;width:100%;min-height:100%;background:#f1eee7}
.pb{width:100%;min-height:100vh;min-height:100dvh;overflow-x:hidden;box-sizing:border-box;padding:24px 14px;font:14px Inter,sans-serif;color:#26231f;background:radial-gradient(circle at 12% 18%,#f6c7c1 0,transparent 32%),radial-gradient(circle at 62% 8%,#c9dcf2 0,transparent 30%),radial-gradient(circle at 40% 65%,#e8d9f3 0,transparent 35%),#f1eee7}
.pb *{box-sizing:border-box}
.pb h1{font:400 40px 'Instrument Serif',serif;margin:0 0 16px;text-align:center}
.grid{max-width:960px;margin:auto;display:grid;gap:20px;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr)}
.glass{background:#ffffff55;border:1px solid #ffffffcc;border-radius:28px;padding:14px;backdrop-filter:blur(18px) saturate(1.4);-webkit-backdrop-filter:blur(18px) saturate(1.4);box-shadow:0 20px 50px #5b4a3a22}
.screen{position:relative;border-radius:18px;overflow:hidden;background:#26231f;color:#fff}
.screen video{width:100%;height:100%;object-fit:cover}
.over{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:20px;pointer-events:none}
.row{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;justify-content:center}
.scroll{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;padding:3px}
.pb button,.pb .file{font:inherit;white-space:nowrap;border:1px solid #26231f22;background:#ffffffaa;color:inherit;border-radius:99px;padding:8px 14px;cursor:pointer}
.pb button.on,.pb button.go{background:#26231f;color:#fff}
.pb button:disabled{opacity:.4}
.pb :focus-visible,.file:focus-within{outline:2px solid #6a4bd1}
.file input{position:absolute;opacity:0;width:1px}
.label{display:block;font-weight:600;margin-top:14px}
.pb input[type=text]{width:100%;margin-top:14px;padding:10px 14px;border-radius:12px;border:1px solid #26231f22;font:inherit}
.pb canvas{display:block;margin:auto;max-width:100%;max-height:75vh;box-shadow:0 10px 28px #0003}
@media(max-width:700px){.grid{grid-template-columns:minmax(0,1fr)}}`;

export default function PhotoBooth() {
  const [options, setOptions] = useState<BoothOptions>(INITIAL_BOOTH_OPTIONS);
  const [live, setLive] = useState(false);
  const [mirror, setMirror] = useState(true);
  const [timer, setTimer] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const runRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);

  const patchOptions = (patch: Partial<BoothOptions>) =>
    setOptions((prev) => ({ ...prev, ...patch }));

  const [w, h] = sizeFor(options.count);
  const full = options.shots.length >= options.count;

  useEffect(() => {
    renderStrip(canvasRef.current, options);
    document.fonts?.ready.then(() => renderStrip(canvasRef.current, options));
  }, [options]);

  useEffect(() => {
    return () => {
      runRef.current++;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setLive(true);
      setMsg("");
    } catch {
      setMsg("Camera is blocked or unavailable here. You can upload photos instead.");
    }
  }

  async function capture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    const id = ++runRef.current;
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    setBusy(true);
    patchOptions({ shots: [] });

    const shots: HTMLCanvasElement[] = [];
    for (let i = 0; i < options.count; i++) {
      for (let s = 3; s; s--) {
        setTimer(s);
        await wait(900);
        if (id !== runRef.current) return;
      }
      setTimer(null);
      shots.push(crop(video, video.videoWidth, video.videoHeight, w, h, mirror));
      patchOptions({ shots: [...shots] });
      await wait(700);
      if (id !== runRef.current) return;
    }
    setBusy(false);
  }

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    const shots = full ? [] : [...options.shots];

    for (const file of files.slice(0, options.count - shots.length)) {
      try {
        const img = await createImageBitmap(file);
        const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
        shots.push(
          crop(
            img,
            img.width,
            img.height,
            Math.round(img.width * scale),
            Math.round(img.height * scale)
          )
        );
      } catch {
        setMsg("That file could not be read. Try a JPG or PNG.");
      }
    }
    patchOptions({ shots });
  }

  function reset(patch: Partial<BoothOptions> = {}) {
    runRef.current++;
    setBusy(false);
    setTimer(null);
    patchOptions({ ...patch, shots: [] });
  }

  async function save(pair: boolean) {
    const sourceCanvas = canvasRef.current;
    if (!sourceCanvas) return;

    let targetCanvas: HTMLCanvasElement = sourceCanvas;
    if (pair) {
      const pairCanvas = document.createElement("canvas");
      pairCanvas.width = 1200;
      pairCanvas.height = sourceCanvas.height;
      const ctx = pairCanvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(sourceCanvas, 0, 0);
        ctx.drawImage(sourceCanvas, 600, 0);
      }
      targetCanvas = pairCanvas;
    }

    const data = await new Promise<Blob | null>((resolve) =>
      targetCanvas.toBlob(resolve, "image/png")
    );
    const filename = pair ? "booth-pair.png" : "booth-strip.png";

    try {
      if (window.claude?.use) {
        const dl = await window.claude.use("downloads");
        if (!dl) {
          setMsg("Saving is unavailable in this view.");
          return;
        }
        await dl.save({ filename, data });
      } else if (data) {
        const url = URL.createObjectURL(data);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      }
      setMsg("Saved.");
    } catch {
      setMsg("Not saved. Press the button to try again.");
    }
  }

  return (
    <div className="pb">
      <style>{CSS}</style>
      <h1><span className="text-black ">SnapBooth</span></h1>
      <div className="grid">
        <main>
          <CameraStage
            videoRef={videoRef}
            width={w}
            height={h}
            live={live}
            mirror={mirror}
            timer={timer}
            busy={busy}
            full={full}
            filterTuple={FILTERS[options.filter]}
            onStartCamera={startCamera}
            onCapture={capture}
            onUpload={upload}
            onToggleMirror={() => setMirror((m) => !m)}
            onReset={() => reset()}
          />
          <BoothControls
            options={options}
            busy={busy}
            onSelectCount={(count: ShotCount) => reset({ count })}
            onPatch={patchOptions}
          />
        </main>

        <StripPreview
          canvasRef={canvasRef}
          full={full}
          busy={busy}
          message={msg}
          onSave={save}
        />
      </div>
    </div>
  );
}