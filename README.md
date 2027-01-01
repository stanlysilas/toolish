# Toolish

Toolish is a static, Apple-inspired toolbox for small everyday jobs. It follows the device's light or dark appearance automatically. It runs in a browser, keeps selected files on the device, and can be hosted on GitHub Pages or another static host. It has no account, app server, runtime CDN, or API dependency.

## Tools

### Images

- Resize, enlarge, or convert PNG, JPEG, and WebP images.
- Compress an image and compare the new size.
- Rotate or flip an image.
- Remove a portrait background on the device. This uses the bundled MediaPipe people segmentation model, so it is designed for people rather than arbitrary objects.
- Strip image metadata by re-encoding a JPEG, PNG, or WebP copy.

### PDFs

- Merge PDFs and choose their order.
- Extract a page range or save selected pages separately.
- Turn images into a multipage PDF.
- Add page numbers and an optional text watermark to a new PDF copy.

### Text and data

- Clean whitespace, blank lines, duplicate lines, line order, or letter case.
- Compare two versions line by line.
- Preview a safe Markdown subset.
- Format, minify, and validate JSON.
- Convert CSV and JSON, and preview a table.
- Encode or decode URL components, UTF-8 Base64, and common HTML entities.

### Files

- Create and unpack ZIP files.
- Batch rename into numbered copies packaged in a ZIP.
- Inspect file details, image dimensions, audio duration, and PDF page count when supported.
- Calculate SHA-256, SHA-384, or SHA-512 file checksums.
- Generate batches of UUID version 4 identifiers.

### Utilities

- Make QR codes and save them as SVG or PNG.
- Convert common length, weight, temperature, and data units.
- Convert Unix timestamps and local date/time values.
- Calculate percentages, ratios, and percentage changes.
- Check text/background color contrast against common WCAG thresholds.
- Calculate the days between dates or add and subtract days.
- Extract a set of representative colors from an image and copy their hex values.

### Audio and privacy

- Trim browser-supported audio and export an uncompressed WAV copy.
- Generate random passwords with chosen character groups. The password is not saved or sent by Toolish.

## Local and offline use

The tools process files in the browser. They do not upload files. The background removal model and helper libraries are stored in `vendor/`; they are not fetched from a CDN at runtime. The model and its WASM helper are stored as base64 text for GitHub's text-file publishing connector; the service worker decodes them locally when the cutout tool needs them.

Open the site through HTTPS or `localhost` so the service worker can cache it. On the first visit, the browser downloads the app, libraries, and portrait model. After that cache completes, the site shell and bundled tools can load offline. Browser storage can be cleared by the browser or device, so an offline copy is not permanent storage.

For a quick local preview, run a static server from this folder, for example:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## GitHub Pages

This repository includes a GitHub Actions workflow that publishes the site whenever a change is pushed to `main`. There is no build or install step. GitHub Pages uses the workflow as its publishing source; after its first successful run, open the repository's **Settings → Pages** page to see the site URL.

Open the published HTTPS URL once and let the offline cache finish. If the site is hosted under a repository subpath, bundled assets and service-worker paths are relative to that path.

## Practical limits

- Image tools use browser canvas and memory. Very large images can exceed the browser’s available memory; image processing rejects files over 100 MB or images over 30 million pixels.
- PDF merge and split limit combined or individual input to 250 MB. Page numbering and watermarking limits one PDF to 150 MB. Images-to-PDF limits selected files to 250 MB combined and 60 million pixels.
- ZIP creation, unpacking, renaming, and checksum tools limit selected/input data to 250 MB. Unpacking also limits expanded content to 250 MB. Encrypted ZIP files are not supported.
- Audio trim depends on the browser’s audio decoder and produces uncompressed WAV, which can be much larger than the source. The input limit is 150 MB.
- The portrait cutout is intended for people. It is not an object or pet background remover.
- Image enlargement uses browser resampling. It makes a larger image but does not reconstruct missing detail.
- Metadata removal creates a new image copy by re-encoding. The original file is unchanged; color profiles and other embedded metadata may also be removed.

## Bundled licenses

Bundled third-party code and model notices are in `vendor/`, including PDF-lib, fflate, the QR generator, Lucide icons, and MediaPipe. The MediaPipe model attribution is recorded in `vendor/mediapipe/MODEL-ATTRIBUTION.md`.
