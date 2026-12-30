<h1 align="center">Capacitor AR Scanner</h1>
<p align="center"><strong><code>capacitor-ar-scanner</code></strong></p>
<p align="center">
  Point the camera at an object and get its size, its volume, its barcode and a photo.<br>
  A native camera preview behind your own web UI, with LiDAR measurement on iPhone and iPad.<br>
  Ready for coding agents: their instructions are in the package.
</p>
<p align="center">
  <a href="https://github.com/ivebotunac/capacitor-ar-scanner/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/ivebotunac/capacitor-ar-scanner/ci.yml?branch=main&style=flat-square&label=CI" alt="CI status"></a>
  <a href="https://www.npmjs.com/package/capacitor-ar-scanner"><img src="https://img.shields.io/npm/v/capacitor-ar-scanner?style=flat-square" alt="npm version"></a>
  <a href="#install"><img src="https://img.shields.io/badge/Capacitor-9-119eff?style=flat-square" alt="Capacitor 9"></a>
  <a href="#for-coding-agents"><img src="https://img.shields.io/badge/coding_agents-ready-7c3aed?style=flat-square" alt="Ready for coding agents"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/npm/l/capacitor-ar-scanner?style=flat-square" alt="MIT license"></a>
</p>

## What works where

|                                            | iPhone and iPad with LiDAR | Other iPhones and iPads | Android |
| ------------------------------------------ | :------------------------: | :---------------------: | :-----: |
| Camera preview behind your UI              |            Yes             |           Yes           |   Yes   |
| Photo, 1280 px and 1024 px, as base64 JPEG |            Yes             |           Yes           |   Yes   |
| Barcodes: EAN-13, EAN-8, UPC-E             |            Yes             |           Yes           |   Yes   |
| Torch                                      |            Yes             |           Yes           |   Yes   |
| Width, height, depth and volume            |            Yes             |            -            |    -    |
| Live mesh over the object                  |            Yes             |            -            |    -    |

Volume is that of the box around the object. Measuring and barcode reading happen on the device, and the photo goes
only where your app sends it. On Android the barcode reader is Google's ML Kit, which
[reports usage data of its own](https://developers.google.com/ml-kit/android-data-disclosure) that Google Play's Data
safety form asks about. On the web every method rejects as unavailable.

## Install

```bash
npm install capacitor-ar-scanner
npx cap sync
```

| Capacitor | Plugin | Install                                     | Minimum versions           |
| --------- | ------ | ------------------------------------------- | -------------------------- |
| `9.x`     | `9.x`  | `npm install capacitor-ar-scanner`          | iOS 16, Android 8 (API 26) |
| `8.x`     | `8.x`  | `npm install capacitor-ar-scanner@latest-8` | iOS 15, Android 7 (API 24) |

The major version follows Capacitor's. New work goes into 9.x; 8.x stays on npm as it is.

**iOS** needs a reason for the camera in `ios/App/App/Info.plist`, or the app closes when the preview starts:

```xml
<key>NSCameraUsageDescription</key>
<string>Measures the object you point the camera at.</string>
```

**Android** needs nothing: the plugin declares the camera permission and asks for it.

## Usage

**1. Show the camera.** It runs behind the WebView, so while it does your page must not paint a background:

```ts
import { ARScanner } from 'capacitor-ar-scanner';

export async function openCamera() {
  document.documentElement.classList.add('scanning');
  try {
    await ARScanner.startPreview();
  } catch (error) {
    await closeCamera(); // the person said no to the camera
    throw error;
  }
}

export async function closeCamera() {
  await ARScanner.stopPreview();
  document.documentElement.classList.remove('scanning');
}
```

```css
html.scanning,
html.scanning body {
  background: transparent !important;
}
html.scanning ion-content {
  --background: transparent; /* only with Ionic */
}
```

**2. Capture**, from a button:

```ts
import { ARScanner } from 'capacitor-ar-scanner';

export async function shoot(image: HTMLImageElement) {
  const result = await ARScanner.capture({ detectBarcodes: true });
  image.src = `data:image/jpeg;base64,${result.thumbnailBase64}`;
  console.log(result.barcodes?.[0]?.value);
  if (result.hasLidar) {
    console.log(`${result.width} × ${result.height} × ${result.depth} cm, ${result.volume} cm³`);
  }
}
```

Without LiDAR, or when a measurement fails, `capture()` still returns the photo, with `hasLidar: false` and all measures
`0`. After a failure `lidarFallbackCode` says why.

In an app take the [complete page](docs/camera.md#a-camera-page), which also copes with a person who goes back while the
camera is still starting.

## Guides

| Guide                                                | What is in it                                                                      |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [The camera behind your page](docs/camera.md)        | A complete camera page, Ionic, the permission, the torch                           |
| [Measuring an object](docs/measuring.md)             | What can be measured, when it is ready, what to say when it does not work out      |
| [Photos and barcodes](docs/photos-and-barcodes.md)   | The two sizes of the photo, sending it, which barcodes are read                    |
| [When something goes wrong](docs/troubleshooting.md) | What you see, why, and what to do                                                  |

## For coding agents

The plugin is ready for Claude Code, Cursor, Codex and other coding agents. Its instructions, [AGENTS.md](AGENTS.md), are in
the npm package with the guides, so an agent reads the ones for the version you have: the steps, the rules a camera page
keeps, and what it has to leave to you. Install the skill once and your agent finds them by itself:

```bash
npx skills add ivebotunac/capacitor-ar-scanner
```

Or add this line to the `AGENTS.md` or `CLAUDE.md` of your app:

```
Before you touch the camera page, read node_modules/capacitor-ar-scanner/AGENTS.md.
```

Then ask for what you want, such as "add a page that measures a parcel and reads its barcode".

## Example app

[`example-app/`](./example-app) shows the whole API on one screen.

```bash
git clone https://github.com/ivebotunac/capacitor-ar-scanner.git
cd capacitor-ar-scanner && npm install && npm run build
cd example-app && npm run ios     # or: npm run android
npx cap open ios                  # or: npx cap open android
```

## API

<docgen-index>

* [`checkSupport()`](#checksupport)
* [`startPreview(...)`](#startpreview)
* [`stopPreview()`](#stoppreview)
* [`capture(...)`](#capture)
* [`setTorch(...)`](#settorch)
* [`addListener('scanEvent', ...)`](#addlistenerscanevent-)
* [`removeAllListeners()`](#removealllisteners)
* [Interfaces](#interfaces)
* [Type Aliases](#type-aliases)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

### checkSupport()

```typescript
checkSupport() => Promise<SupportResult>
```

Check whether AR scanning is available on the current device and what
depth quality to expect (LiDAR vs world-tracking only).

**Returns:** <code>Promise&lt;<a href="#supportresult">SupportResult</a>&gt;</code>

**Since:** 8.0.0

--------------------


### startPreview(...)

```typescript
startPreview(options?: PreviewOptions | undefined) => Promise<{ started: boolean; }>
```

Start the native AR camera preview rendered behind a transparent WebView.

On iOS the preview is an `ARSCNView` inserted below the WebView; the WebView
is kept transparent so your UI composites on top of the live camera.

On Android the returned promise resolves only once the CameraX use cases are
actually bound (since 8.0.1), so a resolved promise means `capture()` is safe
to call. It rejects if the camera fails to bind or permission is denied.

On iOS the camera permission is requested (first call) and checked before the
AR session starts (since 8.0.2); like Android, the promise rejects with
"Camera permission denied" when access is denied or restricted, instead of
resolving into a silently black preview.

A `stopPreview()` that comes while the camera is still starting cancels the start
(since 9.0.1), and the promise rejects with "Preview was stopped before it started".

| Param         | Type                                                      |
| ------------- | --------------------------------------------------------- |
| **`options`** | <code><a href="#previewoptions">PreviewOptions</a></code> |

**Returns:** <code>Promise&lt;{ started: boolean; }&gt;</code>

**Since:** 8.0.0

--------------------


### stopPreview()

```typescript
stopPreview() => Promise<{ stopped: boolean; }>
```

Stop the AR camera preview and tear down the AR session, restoring the
WebView to its opaque state. Safe to call when no preview is running, or while one
is starting.

**Returns:** <code>Promise&lt;{ stopped: boolean; }&gt;</code>

**Since:** 8.0.0

--------------------


### capture(...)

```typescript
capture(options?: CaptureOptions | undefined) => Promise<ScanResult>
```

Capture the current frame and measure the object at the center of the
viewfinder, returning real-world dimensions plus base64 images for any
downstream AI/ML analysis.

| Param         | Type                                                      |
| ------------- | --------------------------------------------------------- |
| **`options`** | <code><a href="#captureoptions">CaptureOptions</a></code> |

**Returns:** <code>Promise&lt;<a href="#scanresult">ScanResult</a>&gt;</code>

**Since:** 8.0.0

--------------------


### setTorch(...)

```typescript
setTorch(options: TorchOptions) => Promise<{ enabled: boolean; }>
```

Toggle the device torch (flashlight) while the preview is running.

| Param         | Type                                                  |
| ------------- | ----------------------------------------------------- |
| **`options`** | <code><a href="#torchoptions">TorchOptions</a></code> |

**Returns:** <code>Promise&lt;{ enabled: boolean; }&gt;</code>

**Since:** 8.0.0

--------------------


### addListener('scanEvent', ...)

```typescript
addListener(eventName: 'scanEvent', listener: (event: ScanEvent) => void) => Promise<PluginListenerHandle>
```

Listen for live scan events emitted during the preview: tracking state,
mesh progress, capture warnings/errors and camera-health diagnostics.

| Param           | Type                                                                |
| --------------- | ------------------------------------------------------------------- |
| **`eventName`** | <code>'scanEvent'</code>                                            |
| **`listener`**  | <code>(event: <a href="#scanevent">ScanEvent</a>) =&gt; void</code> |

**Returns:** <code>Promise&lt;<a href="#pluginlistenerhandle">PluginListenerHandle</a>&gt;</code>

**Since:** 8.0.0

--------------------


### removeAllListeners()

```typescript
removeAllListeners() => Promise<void>
```

Remove all listeners registered by this plugin.

**Since:** 8.0.0

--------------------


### Interfaces


#### SupportResult

| Prop               | Type                                                              | Description                                                               | Since |
| ------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------- | ----- |
| **`isSupported`**  | <code>boolean</code>                                              | Whether AR (world tracking) is supported at all on this device.           | 8.0.0 |
| **`hasLidar`**     | <code>boolean</code>                                              | Whether the device has a LiDAR sensor (high-accuracy depth).              | 8.0.0 |
| **`hasDepthApi`**  | <code>boolean</code>                                              | Whether a depth API is available without LiDAR (reserved for future use). | 8.0.0 |
| **`depthQuality`** | <code>'high' \| 'medium' \| 'low' \| 'estimated' \| 'none'</code> | Expected depth/measurement quality on this device.                        | 8.0.0 |


#### PreviewOptions

| Prop                | Type                 | Description                                                                                                                                                         | Default            | Since |
| ------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ----- |
| **`mode`**          | <code>'lidar'</code> | Preview mode. Currently only `'lidar'` (depth-aware world tracking) is supported; the plugin gracefully falls back to image-only on devices without a LiDAR sensor. |                    | 8.0.0 |
| **`forceLidarOff`** | <code>boolean</code> | Force LiDAR/scene-reconstruction off even on capable devices (image-only capture). Useful for debugging or to match Android behavior.                               | <code>false</code> | 8.0.0 |


#### ScanResult

| Prop                      | Type                                                          | Description                                                                                                                                            | Since |
| ------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| **`hasLidar`**            | <code>boolean</code>                                          | Whether the measurement used LiDAR depth (`true`) or was image-only (`false`).                                                                         | 8.0.0 |
| **`width`**               | <code>number</code>                                           | Object width in centimeters.                                                                                                                           | 8.0.0 |
| **`height`**              | <code>number</code>                                           | Object height in centimeters.                                                                                                                          | 8.0.0 |
| **`depth`**               | <code>number</code>                                           | Object depth in centimeters.                                                                                                                           | 8.0.0 |
| **`volume`**              | <code>number</code>                                           | Object volume in cubic centimeters (oriented bounding box, W × H × D).                                                                                 | 8.0.0 |
| **`depthQuality`**        | <code>'high' \| 'medium' \| 'low' \| 'estimated'</code>       | Quality of the depth data used for this measurement.                                                                                                   | 8.0.0 |
| **`pointCount`**          | <code>number</code>                                           | Number of depth points used in the measurement.                                                                                                        | 8.0.0 |
| **`scanMode`**            | <code>'single' \| 'multi-angle'</code>                        | Whether this was a single capture or a multi-angle scan.                                                                                               | 8.0.0 |
| **`cameraAngle`**         | <code>number</code>                                           | How far the surface under the object tilts from level, in degrees.                                                                                     | 8.0.0 |
| **`measureMethod`**       | <code>'lidar'</code>                                          | The measurement method used.                                                                                                                           | 8.0.0 |
| **`capturedImageBase64`** | <code>string</code>                                           | High-resolution (1280px) JPEG, base64-encoded, intended for AI/ML analysis. Not persisted by the plugin.                                               | 8.0.0 |
| **`thumbnailBase64`**     | <code>string</code>                                           | Thumbnail (1024px) JPEG, base64-encoded, intended for display/storage.                                                                                 | 8.0.0 |
| **`lidarFallbackCode`**   | <code><a href="#captureissuecode">CaptureIssueCode</a></code> | iOS: set when the LiDAR measurement failed and the capture fell back to the photo alone (`hasLidar: false`, zero dimensions). Carries the reason code. | 8.0.4 |
| **`barcodes`**            | <code>DetectedBarcode[]</code>                                | The retail barcodes read on the device, present only when `capture()` was called with `detectBarcodes: true`. Empty when none was found.               | 8.1.0 |


#### DetectedBarcode

| Prop         | Type                                                                       | Description                                                                  | Since |
| ------------ | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ----- |
| **`value`**  | <code>string</code>                                                        | The digits as encoded. UPC-A reads as a 13-digit EAN-13 with a leading zero. | 8.1.0 |
| **`format`** | <code>'EAN13' \| 'EAN8' \| 'UPCE'</code>                                   | The symbology.                                                               | 8.1.0 |
| **`box`**    | <code>{ left: number; top: number; right: number; bottom: number; }</code> | Where the barcode is, as fractions of the upright photo, origin top-left.    | 8.1.0 |


#### CaptureOptions

| Prop                 | Type                 | Description                                                                                                                                                                                                                                                        | Default            | Since |
| -------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ----- |
| **`detectBarcodes`** | <code>boolean</code> | Also read EAN-13, EAN-8 and UPC-E barcodes on the device: on iOS with Apple Vision, from the photo's own frame and then a high-resolution still on iOS 16+; on Android with ML Kit, from the full-resolution photo. The photo and every other field are unchanged. | <code>false</code> | 8.1.0 |


#### TorchOptions

| Prop          | Type                 | Description                                               | Since |
| ------------- | -------------------- | --------------------------------------------------------- | ----- |
| **`enabled`** | <code>boolean</code> | Whether the torch should be on (`true`) or off (`false`). | 8.0.0 |


#### PluginListenerHandle

| Prop         | Type                                      |
| ------------ | ----------------------------------------- |
| **`remove`** | <code>() =&gt; Promise&lt;void&gt;</code> |


#### ScanEvent

| Prop                | Type                                                                                                         | Description                                                                                                                                                                                             | Since |
| ------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| **`type`**          | <code>'error' \| 'tracking' \| 'meshProgress' \| 'meshReady' \| 'warning' \| 'processing' \| 'health'</code> | The kind of event being emitted.                                                                                                                                                                        | 8.0.0 |
| **`trackingState`** | <code>'normal' \| 'limited' \| 'notAvailable'</code>                                                         | For `type: 'tracking'`: the current AR tracking state.                                                                                                                                                  | 8.0.0 |
| **`limitedReason`** | <code>'initializing' \| 'excessiveMotion' \| 'insufficientFeatures' \| 'relocalizing'</code>                 | For `type: 'tracking'` with a limited state: why tracking is limited.                                                                                                                                   | 8.0.0 |
| **`meshCount`**     | <code>number</code>                                                                                          | For `type: 'meshProgress' \| 'meshReady'`: number of mesh anchors so far.                                                                                                                               | 8.0.0 |
| **`vertexCount`**   | <code>number</code>                                                                                          | For `type: 'meshProgress' \| 'meshReady'`: total reconstructed vertices.                                                                                                                                | 8.0.0 |
| **`isStable`**      | <code>boolean</code>                                                                                         | For `type: 'meshProgress'`: whether the mesh has stabilized.                                                                                                                                            | 8.0.0 |
| **`isReady`**       | <code>boolean</code>                                                                                         | For `type: 'meshProgress'`: whether enough mesh exists to capture.                                                                                                                                      | 8.0.0 |
| **`message`**       | <code>string</code>                                                                                          | For `type: 'warning' \| 'error'`: a human-readable message.                                                                                                                                             | 8.0.0 |
| **`code`**          | <code><a href="#captureissuecode">CaptureIssueCode</a></code>                                                | For `type: 'warning' \| 'error'`: a machine-readable issue code.                                                                                                                                        | 8.0.0 |
| **`angle`**         | <code>number</code>                                                                                          | For `type: 'warning'` (HOLD_LEVEL): the offending surface angle in degrees.                                                                                                                             | 8.0.0 |
| **`status`**        | <code>string</code>                                                                                          | For `type: 'processing'`: the capture phase. For `type: 'health'`: one of `'stalled' \| 'recovered' \| 'sessionFailed' \| 'interrupted' \| 'interruptionEnded' \| 'noSuperview' \| 'opaqueReasserted'`. | 8.0.0 |
| **`staleSeconds`**  | <code>number</code>                                                                                          | Health diagnostics: seconds since the last camera frame when a stall was detected.                                                                                                                      | 8.0.0 |
| **`attempt`**       | <code>number</code>                                                                                          | Health diagnostics: which self-heal attempt this is.                                                                                                                                                    | 8.0.0 |


### Type Aliases


#### CaptureIssueCode

Codes describing why a capture could not produce a measurement.

<code>'NO_SURFACE' | 'NOT_ENOUGH_DEPTH' | 'CANNOT_ISOLATE' | 'HOLD_LEVEL'</code>

</docgen-api>

## Contributing

Issues and pull requests are welcome. [CONTRIBUTING.md](./CONTRIBUTING.md) says how to build and check a change, and
[CHANGELOG.md](./CHANGELOG.md) what changed in each version.

## License

[MIT](./LICENSE)
