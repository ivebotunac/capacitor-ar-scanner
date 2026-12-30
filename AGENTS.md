# capacitor-ar-scanner, for a coding agent

Read this before you add or change a camera page in an app that uses this plugin. The [README](README.md) next to this file has the API, and `docs/` the details: [the camera behind your page](docs/camera.md), [measuring an object](docs/measuring.md), [photos and barcodes](docs/photos-and-barcodes.md), [when something goes wrong](docs/troubleshooting.md). To change the plugin itself, read [CONTRIBUTING.md](https://github.com/ivebotunac/capacitor-ar-scanner/blob/main/CONTRIBUTING.md).

## What it does

- `ARScanner.startPreview()` shows the camera under the WebView, behind your own HTML.
- `ARScanner.capture()` answers with a photo, on request with the barcodes in it, and on an iPhone or iPad with LiDAR with the width, height, depth and volume of the object in the middle.

It does not measure on Android or without LiDAR, read QR codes, scan barcodes live, record video, use the front camera, or work on the web. It does not recognise what the object is.

## Steps

Run them in the folder of `capacitor.config`, with `ios/` and `android/` already added.

1. Look at the app's Capacitor: `npm ls @capacitor/core`. For 9 `npm install capacitor-ar-scanner`, for 8 `npm install capacitor-ar-scanner@latest-8`. Then `npx cap sync`.
2. iOS: add `NSCameraUsageDescription` to `ios/App/App/Info.plist`, with a sentence that says what this app uses the camera for. Android needs nothing.
3. Take `camera.ts`, the page and the CSS from [docs/camera.md](docs/camera.md#a-camera-page) and fit them to this app.
4. Put `capture()` on a button and handle both answers, with and without measures.
5. Build both platforms, then say what has to be tried on a phone.

## Which call for what

| To | Use |
| --- | --- |
| Know whether this device measures | `checkSupport()`, its `hasLidar` |
| Show and hide the camera | `startPreview()`, `stopPreview()` |
| Take the photo and the measures | `capture()` |
| Read a barcode too | `capture({ detectBarcodes: true })`, then `barcodes` |
| Know when a measure can be taken | the `scanEvent` listener, `type: 'meshReady'`, only with LiDAR |
| Tell the person why there is no measure | `lidarFallbackCode` in the result ([codes](docs/measuring.md#when-it-does-not-work-out)) |
| Turn on the light | `setTorch({ enabled })`; its answer says what really happened |
| Try the page without LiDAR on a phone that has it | `openCamera(ready, true)` of `camera.ts`, which is `startPreview({ forceLidarOff: true })`; `checkSupport()` still says `hasLidar: true` |

## Rules a camera page keeps

- Nothing between `html` and your buttons paints a background while the camera runs. In Ionic that includes `ion-content`, through `--background`.
- `body` has a background of its own the rest of the time, since the WebView is black after `stopPreview()`.
- Every way out of the page calls `stopPreview()`: back, a tab, a route change. In Ionic that is `ionViewWillLeave`, not the destruction of the component.
- A `stopPreview()` cancels a `startPreview()` that has not resolved, which then rejects. That is no fault to show to the person. `camera.ts` runs the two one after another, so there it does not happen.
- `startPreview()` can reject. Take the see-through class off again, and on `Camera permission denied` show a text that sends the person to the app's settings: iOS does not ask twice.
- `capture()` comes from a tap, one at a time. Right after `startPreview()` it can reject on iOS, because there is no picture yet.
- Decide by `hasLidar` and by nothing else. Without it the four measures are `0` and mean unknown: never show, store or calculate with them. `measureMethod` and `depthQuality` do not tell the two apart.
- Never let the button wait for `meshReady` on a device where `checkSupport()` says `hasLidar: false`. It does not come there, and not on Android. With LiDAR it comes again after every `startPreview()`.
- Measures are estimates in centimetres, `volume` is the box around the object in cm³. An object wider than about 36 cm is cut off without a warning.
- The base64 has no `data:` prefix. Show `thumbnailBase64`, send `capturedImageBase64`, and keep neither in `localStorage` or `Preferences`: [a photo is a file](docs/photos-and-barcodes.md#the-photo).
- A barcode's `value` is a string and stays one: a leading zero counts.
- Guard with `Capacitor.isNativePlatform()`: on the web every method rejects.

## Checking without a phone

- The app's own type check and web build.
- iOS: `xcodebuild -project ios/App/App.xcodeproj -scheme App -destination 'generic/platform=iOS Simulator' CODE_SIGN_IDENTITY=- build` (`-workspace ios/App/App.xcworkspace` with CocoaPods)
- Android: `cd android && ./gradlew assembleDebug`
- `/usr/libexec/PlistBuddy -c 'Print NSCameraUsageDescription' ios/App/App/Info.plist` prints the sentence.

A build proves that it compiles, not that the camera shows. The iOS simulator has no camera.

## What only a person can do

- Try it on a phone: the camera shows, the photo comes, the camera light goes out when the page closes, and saying no to the camera ends in a text and not in a black page.
- Measure an object of known size on an iPhone or iPad with LiDAR.
- Go back at once after opening the page, and say yes to the camera only then: the camera light has to go out.
- Fill in the stores' privacy forms. On Android the barcode reader is Google's ML Kit, which [reports usage data of its own](https://developers.google.com/ml-kit/android-data-disclosure).
