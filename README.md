<div align="center">
  <img src="./public/snapbooth-logo.svg" alt="SnapBooth camera logo" width="112" />
  <h1>SnapBooth</h1>
  <p>A browser-based photo booth for capturing, styling, and saving photo strips.</p>
</div>

## About

SnapBooth turns a webcam or a set of uploaded images into a customizable photo strip. Capture one to four photos with a countdown, or use local images when a camera is unavailable. Preview the strip as you work, then save it as a PNG or create a side-by-side print pair.

The app runs entirely in the browser: it has no server, account, or remote image-storage service. Camera access and image processing use browser APIs; uploaded images and captured photos are kept in page memory while the app is open.

## Features

- Capture from a webcam with a mirrored preview and a three-count countdown.
- Upload images as an alternative to camera capture.
- Choose one to four photos per strip.
- Apply 15 color filters, eight strip colors, six themes, and five frame styles.
- Add a caption and optionally print the current date on the strip.
- Preview the generated strip and save either a single strip or a two-copy print pair as PNG.
- Responsive layout for desktop and smaller screens.

## Technology stack

| Technology | Role |
| --- | --- |
| React 19 | UI components and interactive state |
| TypeScript 7 | Application types and build-time checking |
| Vite 8 | Local development server and production bundler |
| Tailwind CSS 4 | CSS processing through the Vite plugin; the interface also uses component-level CSS |
| Browser APIs | Webcam access (`getUserMedia`), image decoding, Canvas rendering, and PNG downloads |

## Requirements

- Node.js compatible with the installed Vite version (Node.js 20.19+ or 22.12+ recommended).
- npm.
- A modern browser. Webcam access requires permission and a secure context (usually `localhost` during development or HTTPS when deployed); image upload works without camera access.

## Getting started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Choose **Start camera** and allow access, or choose **Upload** and select image files.

### Other commands

```bash
npm run build    # Type-check and create the production build in dist/
npm run preview  # Serve the production build locally
npm run lint     # Run Oxlint
```

## Working mechanism

1. **Initialize the booth.** `PhotoBooth` keeps the selected shot count, photos, filter, strip color, theme, frame, caption, and date preference in React state.
2. **Get source photos.** The camera button requests a user-facing video stream with `navigator.mediaDevices.getUserMedia`. **Take photos** captures the selected number of frames after a countdown. Alternatively, **Upload** decodes selected image files in the browser and crops them to the booth's photo dimensions.
3. **Build the strip.** The preview is an HTML canvas. Whenever booth options or photos change, `renderStrip` redraws the strip, crops each photo to fit its frame, applies the selected pixel-based filter, and adds the selected layout, theme, caption, and optional date.
4. **Save the result.** **Save strip** exports the canvas as `booth-strip.png`. **Save print pair** draws two copies side by side and exports `booth-pair.png`. Downloads use the browser by default; when embedded in a host that provides the optional `window.claude` downloads capability, that host handles the save instead.
5. **Clean up camera access.** When the booth component is removed, it stops the media stream's tracks.

## Project structure

```text
photobooth/
├── index.html                         # HTML entry point, page title, and favicon
├── package.json                       # Dependencies and npm scripts
├── public/
│   ├── favicon.svg                    # Browser tab icon
│   ├── icons.svg                      # SVG icon symbols
│   └── snapbooth-logo.svg             # README camera logo
├── src/
│   ├── main.tsx                       # React application entry point
│   ├── index.css                      # Global styles and Tailwind import
│   ├── assets/                        # Starter assets
│   └── components/
│       ├── PhotoBooth.tsx             # App state, capture/upload, lifecycle, and saving
│       ├── CameraStage.tsx             # Camera preview and capture/upload controls
│       ├── BoothControls.tsx           # Photo, filter, color, theme, and frame controls
│       ├── OptionPicker.tsx            # Reusable option selector
│       ├── StripPreview.tsx            # Canvas preview and export buttons
│       ├── canvasRenderer.ts            # Cropping, filter processing, and strip rendering
│       └── photobooth.types.ts          # Booth types and available options
├── tsconfig*.json                      # TypeScript configuration
└── vite.config.ts                      # Vite, React, and Tailwind configuration
```

## Browser and privacy notes

- The camera is only requested after the user selects **Start camera**. If access is blocked or unavailable, the app offers image upload instead.
- Photos are processed locally in the page and are not uploaded to an application server.
- A reload clears the current session's photos and settings.
- The app loads the Instrument Serif and Inter fonts from Google Fonts when online; the browser uses fallback fonts if they are unavailable.
