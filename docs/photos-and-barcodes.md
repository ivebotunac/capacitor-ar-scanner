# Photos and barcodes

## The photo

Every `capture()` answers with the same photo twice, as base64 JPEG without a `data:` prefix:

| Field                 | Longest side | For                           |
| --------------------- | ------------ | ----------------------------- |
| `capturedImageBase64` | 1280 px      | A server or a model           |
| `thumbnailBase64`     | 1024 px      | The screen, a list, a history |

```ts
import { ARScanner } from 'capacitor-ar-scanner';

export async function takePhoto(image: HTMLImageElement): Promise<string> {
  const { capturedImageBase64, thumbnailBase64 } = await ARScanner.capture();
  if (!capturedImageBase64) throw new Error('No photo');
  image.src = `data:image/jpeg;base64,${thumbnailBase64}`;
  return capturedImageBase64;
}
```

The plugin keeps and sends nothing: the photo is only in the result. Do not put it into `localStorage` or
`Preferences`, which are not made for it. Write a file with
`@capacitor/filesystem`, into `Directory.Data`, and remember its name and not its full path: on iOS the folder of the app
can move with an update.

On iOS the photo is turned for a phone held upright. In landscape it comes out lying on its side. On Android it is
turned for the way the phone was held at `startPreview()`.

If your app sends the photo to someone else's service, such as an AI model, say so and ask first. Apple's
[guideline 5.1.2](https://developer.apple.com/app-store/review/guidelines/#data-use-and-sharing) requires it.

## Barcodes

```ts
import { ARScanner } from 'capacitor-ar-scanner';

export async function readBarcode(): Promise<string | undefined> {
  const { barcodes } = await ARScanner.capture({ detectBarcodes: true });
  return barcodes?.[0]?.value;
}
```

- They are read from the photo, at the moment of the `capture()`. There is no live scanning: the person takes a picture.
- `EAN13`, `EAN8` and `UPCE`, the codes on goods in a shop. No QR codes.
- UPC-A comes as a 13-digit `EAN13` with a leading zero. Keep `value` a string, or the zero is lost.
- `barcodes` is empty when none was found, and missing without `detectBarcodes`.
- `box` is where the code is in the photo, in fractions from the top left: `box.left * image.width`. On iOS it can
  come from a second picture taken right after, so it may be slightly off when the phone moved.

The digits are read on the device. On Android that is Google's ML Kit, which
[reports usage data of its own](https://developers.google.com/ml-kit/android-data-disclosure) that Google Play's Data
safety form asks about.
