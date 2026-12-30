# When something goes wrong

| What you see                                         | Why                                                           | What to do                                                                          |
| ---------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| The camera does not show, the page looks as always   | Something in the page paints a background                     | [Make every layer see-through](camera.md#a-camera-page), in Ionic `ion-content` too |
| The app closes when the camera starts, on iOS        | No `NSCameraUsageDescription`                                 | Add it to `ios/App/App/Info.plist`                                                  |
| `Camera permission denied`                           | The person said no, now or before                             | [Send them to the settings](camera.md#permission)                                   |
| `Preview is not running. Call startPreview() first.` | `capture()` before `startPreview()` resolved, or after a stop | Await `startPreview()`, and enable the button after it                              |
| `Preview was stopped before it started`              | `stopPreview()` came while the camera was starting            | Nothing: the camera is off, as asked                                                |
| `Capture failed — try again`, on iOS                 | No picture yet, or another capture still runs                 | Capture from a button, one at a time                                                |
| The button that waits for `meshReady` stays off      | The device has no LiDAR                                       | [Ask `checkSupport()`](measuring.md#when-it-is-ready)                               |
| Every measure is `0`                                 | `hasLidar` is `false`: only a photo was taken                 | Read [`lidarFallbackCode`](measuring.md#when-it-does-not-work-out)                  |
| A large object comes out too small                   | It is wider than about 36 cm                                  | [What can be measured](measuring.md#what-can-be-measured)                           |
| Pages are black after the camera closed              | The WebView is black and the page has no background           | Give `body` a background                                                            |
| The camera light stays on after leaving the page     | `stopPreview()` was not called, or 9.0.0 and older: too early | Stop it [when the page leaves](camera.md#with-ionic), and update the plugin         |
| `not available on web`                               | There is no web version                                       | Ask `Capacitor.isNativePlatform()` first                                            |
| A black camera in the iOS simulator                  | It has no camera                                              | Use a phone                                                                         |
| Xcode says "multiple similar targets 'Capacitor'"    | A plugin was installed and not synced                         | `npx cap sync`                                                                      |
