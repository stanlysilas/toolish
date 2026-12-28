const CACHE_NAME = "toolish-static-v18";
const APP_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./extra-tools.js",
  "./manifest.json",
  "./assets/mark.svg",
  "./assets/icons/arrow-down.svg",
  "./assets/icons/audio-lines.svg",
  "./assets/icons/arrow-left.svg",
  "./assets/icons/arrow-up-right.svg",
  "./assets/icons/arrow-up.svg",
  "./assets/icons/check.svg",
  "./assets/icons/code-xml.svg",
  "./assets/icons/download.svg",
  "./assets/icons/file-image.svg",
  "./assets/icons/file-minus-2.svg",
  "./assets/icons/files.svg",
  "./assets/icons/flip-horizontal.svg",
  "./assets/icons/hard-drive.svg",
  "./assets/icons/house.svg",
  "./assets/icons/image.svg",
  "./assets/icons/info.svg",
  "./assets/icons/minimize-2.svg",
  "./assets/icons/rotate-ccw.svg",
  "./assets/icons/rotate-cw.svg",
  "./assets/icons/search.svg",
  "./assets/icons/scan-face.svg",
  "./assets/icons/shield-check.svg",
  "./assets/icons/sparkles.svg",
  "./assets/icons/upload.svg",
  "./assets/icons/wand-sparkles.svg",
  "./assets/icons/x.svg",
  "./vendor/pdf-lib.min.js",
  "./vendor/fflate.js",
  "./vendor/qrcode-generator.js",
  "./vendor/mediapipe/vision_bundle.mjs",
  "./vendor/mediapipe/wasm/vision_wasm_internal.js",
  ...Array.from({ length: 5 }, (_, index) => `./vendor/mediapipe/wasm/vision_wasm_internal.wasm.b64.${String(index + 1).padStart(3, "0")}`),
  ...Array.from({ length: 6 }, (_, index) => `./vendor/mediapipe/models/selfie_multiclass_256x256.tflite.b64.${String(index + 1).padStart(3, "0")}`),
];

const encodedAssets = new Map([
  ["vision_wasm_internal.wasm", [5, "./vendor/mediapipe/wasm/vision_wasm_internal.wasm.b64", "application/wasm"]],
  ["selfie_multiclass_256x256.tflite", [6, "./vendor/mediapipe/models/selfie_multiclass_256x256.tflite.b64", "application/octet-stream"]],
]);
const decodedAssets = new Map();

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES.map((path) => new Request(new URL(path, self.registration.scope), { cache: "reload" })))));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => (key.startsWith("toolish-static-") || key.startsWith("handybench-static-")) && key !== CACHE_NAME).map((key) => caches.delete(key)))),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const assetName = new URL(request.url).pathname.split("/").pop();
  if (encodedAssets.has(assetName)) {
    event.respondWith((async () => {
      if (decodedAssets.has(assetName)) return decodedAssets.get(assetName).clone();
      const [partCount, pathPrefix, contentType] = encodedAssets.get(assetName);
      const encodedParts = await Promise.all(Array.from({ length: partCount }, async (_, index) => {
        const path = `${pathPrefix}.${String(index + 1).padStart(3, "0")}`;
        const encodedUrl = new URL(path, self.location.href).href;
        const response = await caches.match(encodedUrl) || await fetch(encodedUrl);
        if (!response.ok) throw new Error(`Could not load bundled asset part ${index + 1}`);
        return response.text();
      }));
      const binary = Uint8Array.from(atob(encodedParts.join("").trim()), (character) => character.charCodeAt(0));
      const response = new Response(binary, { headers: { "Content-Type": contentType } });
      decodedAssets.set(assetName, response.clone());
      return response;
    })());
    return;
  }
  event.respondWith(
      caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }).catch(async () => {
      if (request.mode === "navigate") return (await caches.match("./index.html")) || Response.error();
      return Response.error();
    }),
  );
});
