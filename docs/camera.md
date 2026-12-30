# The camera behind your page

The plugin puts the camera under the WebView and makes the WebView see-through. Your buttons and text are ordinary HTML on
top of it. So a camera page does three things: it paints no background while the camera runs, it stops the camera when it
closes, and it answers when the person says no to the camera.

## A camera page

```ts
// camera.ts
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { ARScanner } from 'capacitor-ar-scanner';

const page = document.documentElement.classList;
let listener: PluginListenerHandle | undefined;
let last: Promise<unknown> = Promise.resolve();

/** One after another, so a quick back and forth ends as the last call asks. */
function inTurn<T>(work: () => Promise<T>): Promise<T> {
  const turn = last.then(work);
  last = turn.catch(() => undefined);
  return turn;
}

async function stop(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await listener?.remove();
  listener = undefined;
  await ARScanner.stopPreview();
  page.remove('scanning');
}

/** Call it when the page is on screen. ready() turns the button on. False where there is no camera. */
export function openCamera(ready: () => void, forceLidarOff = false): Promise<boolean> {
  return inTurn(async () => {
    if (!Capacitor.isNativePlatform()) return false;
    page.add('scanning');
    try {
      const { hasLidar } = await ARScanner.checkSupport();
      const measures = hasLidar && !forceLidarOff;
      await listener?.remove();
      listener = await ARScanner.addListener('scanEvent', ({ type }) => {
        if (type === 'meshReady') ready();
      });
      await ARScanner.startPreview({ forceLidarOff });
      if (!measures) ready(); // without LiDAR meshReady never comes
      return true;
    } catch (error) {
      await stop();
      throw error;
    }
  });
}

/** Call it when the page closes, also while the camera is still starting. */
export function closeCamera(): Promise<void> {
  page.remove('scanning'); // at once: the next page must not be see-through while a start finishes
  return inTurn(stop);
}
```

Without the turns a `stopPreview()` cancels a `startPreview()` that has not resolved, which then rejects with
`Preview was stopped before it started`. In 9.0.0 and 8.x it does not cancel it, and the camera stays on.

The page itself, here without a framework. The object to measure goes under the mark, in the centre of the screen:

```html
<div id="mark"></div>
<p id="text"></p>
<img id="photo" alt="" />
<button id="shoot">Take a picture</button>
```

```ts
// page.ts
import { ARScanner } from 'capacitor-ar-scanner';
import { closeCamera, openCamera } from './camera';

const text = document.querySelector<HTMLElement>('#text')!;
const photo = document.querySelector<HTMLImageElement>('#photo')!;
const shoot = document.querySelector<HTMLButtonElement>('#shoot')!;

export async function enter() {
  shoot.disabled = true;
  text.textContent = 'Move the phone slowly around the object';
  try {
    const opened = await openCamera(() => {
      shoot.disabled = false;
      text.textContent = 'Aim the mark at the object';
    });
    if (!opened) text.textContent = 'The camera works in the app on a phone';
  } catch (error) {
    const denied = error instanceof Error && error.message === 'Camera permission denied';
    text.textContent = denied ? 'Allow the camera for this app in the settings' : 'The camera did not start';
  }
}

export const leave = closeCamera;

shoot.addEventListener('click', async () => {
  shoot.disabled = true;
  try {
    const result = await ARScanner.capture();
    photo.src = `data:image/jpeg;base64,${result.thumbnailBase64}`;
    text.textContent = result.hasLidar ? `${result.volume.toFixed(0)} cm³` : 'Photo taken, without measures';
  } catch {
    text.textContent = 'Try again';
  } finally {
    shoot.disabled = false;
  }
});
```

```css
#mark {
  position: fixed;
  top: 50%;
  left: 50%;
  width: 32px;
  height: 32px;
  border: 2px solid #fff;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}
```

While the camera runs nothing may paint over it:

```css
html.scanning,
html.scanning body {
  background: transparent !important;
}
```

Everything between `body` and your buttons must be see-through too: an app root or a page wrapper with a colour of its own
hides the camera. After `stopPreview()` the WebView itself is black, so give `body` a background for all other pages.

## With Ionic

`ion-content` paints its own background:

```css
html.scanning ion-content {
  --background: transparent;
}
```

Start the camera when the page has finished entering and stop it when it begins to leave: `ionViewDidEnter` and
`ionViewWillLeave`, which are `onIonViewDidEnter` and `onIonViewWillLeave` in Vue and `useIonViewDidEnter` and
`useIonViewWillLeave` in React. Ionic keeps a page alive behind the next one, so a camera that is stopped only when the
component is destroyed keeps running.

On iOS a swipe back shows the page before through the see-through one. Turn the gesture off while the camera page is open,
with `swipeGesture` on `ion-router-outlet`. On all other pages set it to `true` on iOS only: on Android it is off by default.

## Permission

`startPreview()` asks for the camera the first time. When the person says no, or said no before, it rejects with
`Camera permission denied`. iOS does not ask a second time, so show a text that sends the person to the app's settings.
`@capacitor/app` has no call that opens them.

- **iOS** needs `NSCameraUsageDescription` in `ios/App/App/Info.plist`. Without it the system closes the app.
- **Android** needs nothing: the plugin declares the permission. It also declares the camera as required, so Google Play
  does not offer the app on a device without one.

## Torch

```ts
import { ARScanner } from 'capacitor-ar-scanner';

export async function toggleTorch(on: boolean): Promise<boolean> {
  const { enabled } = await ARScanner.setTorch({ enabled: on });
  return enabled;
}
```

`enabled` is what really happened: `false` on a device without a torch. Draw the button from it. The torch works only while
the camera runs, so turn it on again after every start. Do not count on it after the app was in the background either: turn it
off, and the button with it, on `pause` of `@capacitor/app`.

## Other apps, calls and folding

When the person comes back to the app the plugin starts the camera session again by itself, and it does the same when the
picture freezes on iOS. A `scanEvent` of the type `health` says so; it is there for your logs, and you do not have to act on
it. After that, and after every `startPreview()`, the surroundings are scanned from the start and `meshReady` comes again.
