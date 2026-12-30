# Measuring an object

An iPhone or iPad with LiDAR measures what you aim at. Every other device takes the photo, and reads barcodes, without
measures. One code path covers both: call `capture()` and look at `hasLidar` in the result.

## Measure

```ts
import { ARScanner, type ScanResult } from 'capacitor-ar-scanner';

export async function measure(): Promise<{ result: ScanResult; text: string }> {
  const result = await ARScanner.capture();
  if (!result.hasLidar) return { result, text: 'Photo taken, without measures' };
  const [width, height, depth] = [result.width, result.height, result.depth].map((side) => side.toFixed(1));
  return { result, text: `${width} × ${height} × ${depth} cm` };
}
```

Call it from a button, not right after `startPreview()`: on iOS the first picture arrives a moment later, and until then
`capture()` rejects with `Capture failed — try again`. One capture runs at a time, so disable the button while it does.

| Field             | What it is                                                               |
| ----------------- | ------------------------------------------------------------------------ |
| `width`, `depth`  | The longer and the shorter side on the surface, in centimetres           |
| `height`          | From the surface to the highest point, in centimetres                    |
| `volume`          | Width × height × depth in cm³, so the box around the object, not its own |
| `hasLidar: false` | No measures: all four are `0`, which means unknown and not a size        |

The plugin gives no error margin. Show a measure as an estimate, and let the person correct it where it matters.

## What can be measured

- An object that stands on a level surface, such as a table or the floor. Not one on a wall or in a hand.
- With its middle under the centre of the screen. Draw a mark there.
- Up to about 36 cm across, since points farther than 18 cm from the centre are left out. A larger object is cut off, with
  no warning.
- Higher than 5 mm, and with nothing else close to it: a neighbour within those 18 cm is measured along.
- A thin part that stands far above the rest, such as a handle, can be left out of the height.

## When it is ready

With LiDAR the camera first has to see the surroundings. The `scanEvent` listener gets `meshReady` when it has, after every
`startPreview()`. It comes only from a device with LiDAR, so a button that waits for it never wakes up on another one. Ask
`checkSupport()`, as `openCamera` in [camera.ts](camera.md#a-camera-page) does, and add the listener before `startPreview()`.

`scanEvent` also carries `tracking` with `trackingState: 'limited'` and a `limitedReason`, such as `excessiveMotion`, for a
hint like "move slower". No event says that tracking is normal again, so take the hint away after a moment. The same reason
is not sent twice in a row, so the hint may not come back. Android sends only `error`.

## When it does not work out

`capture()` still answers, with the photo, `hasLidar: false` and the reason in `lidarFallbackCode`:

| `lidarFallbackCode` | Why                                       | What to tell the person                     |
| ------------------- | ----------------------------------------- | ------------------------------------------- |
| `NO_SURFACE`        | Nothing was found under the centre        | Point the camera at the object              |
| `NOT_ENOUGH_DEPTH`  | Too few depth points                      | Come closer, or give it more light          |
| `CANNOT_ISOLATE`    | No object could be told from the surface  | Put it on a clear surface, away from others |
| `HOLD_LEVEL`        | The surface tilts by more than 12 degrees | Put it on a level surface and aim again     |

No code and `hasLidar: false` means the device has no LiDAR, or `startPreview({ forceLidarOff: true })` turned it off. That
option is how you try the photo-only path on a phone that has one. `checkSupport()` still answers `hasLidar: true` then and
`meshReady` does not come, so use `openCamera(ready, true)` from [camera.ts](camera.md#a-camera-page).
