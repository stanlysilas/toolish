const TOOL_INFO = {
  image: { kicker: "IMAGE STUDIO", title: "Resize and convert", description: "Change dimensions, make a clean 2× or 4× enlargement, or convert between PNG, JPEG, and WebP." },
  compress: { kicker: "IMAGE STUDIO", title: "Compress images", description: "Choose a compact image format and quality, then compare the new file size before downloading." },
  rotate: { kicker: "IMAGE STUDIO", title: "Rotate and flip", description: "Turn a photo upright or mirror it horizontally. The original stays untouched." },
  background: { kicker: "IMAGE STUDIO", title: "Remove a background", description: "Create a transparent portrait cutout automatically. Segmentation runs on this device and keeps hair, skin, and clothes together." },
  merge: { kicker: "PDF DESK", title: "Put PDFs together", description: "Combine several PDFs into one file. Change their order first, then merge the pages in that order." },
  split: { kicker: "PDF DESK", title: "Take pages out of a PDF", description: "Keep a page range as a new PDF, or save each selected page as its own file." },
  imagepdf: { kicker: "PDF DESK", title: "Images into one PDF", description: "Turn a set of pictures into a tidy, shareable PDF, one picture per page." },
  ...window.TOOLISH_EXTRA_INFO,
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const pdf = () => window.PDFLib?.PDFDocument;
const maxPdfBytes = 250 * 1024 * 1024;
let toastTimer;
let imageSegmenterPromise;
let offlineCacheReady = false;

function decorateLucideIcons(root = document) {
  $$('[data-lucide]', root).forEach((node) => {
    const name = node.dataset.lucide;
    if (!/^[a-z0-9-]+$/.test(name || "")) return;
    node.classList.add("lucide-icon");
    node.style.setProperty("--lucide-src", `url("./assets/icons/${name}.svg")`);
    if (!node.hasAttribute("aria-hidden") && !node.closest("button[aria-label]")) node.setAttribute("aria-hidden", "true");
  });
}

function toast(message) {
  const node = $("#toast");
  node.textContent = message;
  node.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("visible"), 2600);
}

function prettySize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function cleanName(name) {
  return name.replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|\x00-\x1f]/g, "-").trim() || "file";
}

function setNotice(node, message, tone = "") {
  if (!node) return;
  node.textContent = message;
  node.className = `notice ${tone}`.trim();
}

function releaseBlobLinks(root) {
  if (!root) return;
  root.querySelectorAll('a[href^="blob:"]').forEach((link) => URL.revokeObjectURL(link.href));
}

function makeResult(box, blob, filename, detail) {
  releaseBlobLinks(box);
  const url = URL.createObjectURL(blob);
  box.replaceChildren();
  box.hidden = false;
  const title = document.createElement("p");
  title.className = "result-title";
  title.textContent = "Ready to download";
  const info = document.createElement("p");
  info.className = "result-detail";
  info.textContent = `${filename} · ${detail || prettySize(blob.size)}`;
  const link = document.createElement("a");
  link.className = "result-link";
  link.href = url;
  link.download = filename;
  link.innerHTML = '<span>Download file</span><span class="inline-icon" data-lucide="download"></span>';
  decorateLucideIcons(link);
  box.append(title, info, link);
}

function addDownloadResult(container, blob, filename, detail) {
  const row = document.createElement("div");
  row.className = "file-row";
  const name = document.createElement("span");
  name.className = "file-row-name";
  name.textContent = filename;
  const meta = document.createElement("span");
  meta.className = "file-row-meta";
  meta.textContent = detail || prettySize(blob.size);
  const link = document.createElement("a");
  link.className = "inline-download";
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.innerHTML = '<span>Download</span><span class="inline-icon" data-lucide="download"></span>';
  decorateLucideIcons(link);
  row.append(name, meta, link);
  container.append(row);
}

function templateFor(tool) {
  const extraTemplate = window.TOOLISH_EXTRA_TEMPLATES?.[tool];
  if (extraTemplate) return extraTemplate;
  if (tool === "image") return `
    <div class="workbench-grid">
      <section class="panel">
        <div class="panel-heading"><h2>Choose an image</h2><span class="step-label">01 / SOURCE</span></div>
        <label class="dropzone" id="image-drop">
          <input id="image-file" type="file" accept="image/*" />
          <span class="drop-icon"><span data-lucide="upload"></span></span><strong>Drop an image here or browse</strong><small>PNG, JPEG, WebP, and formats your browser can open · up to 100 MB</small>
        </label>
        <div id="image-chip" class="file-chip"></div>
        <div class="preview-wrap" id="image-preview-wrap"><canvas id="image-preview" hidden></canvas><span id="image-preview-empty" class="preview-empty">Your preview will appear here</span></div>
      </section>
      <section class="panel">
        <div class="panel-heading"><h2>Set the finish</h2><span class="step-label">02 / OUTPUT</span></div>
        <div class="form-stack">
          <div class="field-row"><label><span class="field-label">Width (px)</span><input class="form-control" id="image-width" type="number" min="1" max="12000" value="1600" /></label><label><span class="field-label">Height (px)</span><input class="form-control" id="image-height" type="number" min="1" max="12000" value="1200" /></label></div>
          <div class="field-row"><label class="inline-field"><input id="image-lock" type="checkbox" checked /> Keep proportions</label><label><span class="field-label">Quick scale</span><select class="form-control" id="image-scale"><option value="custom">Custom size</option><option value="0.5">Half size</option><option value="1">Original size</option><option value="2">2× enlarge</option><option value="4">4× enlarge</option></select></label></div>
          <label><span class="field-label">Save as</span><select class="form-control" id="image-format"><option value="image/webp">WebP · smaller files</option><option value="image/jpeg">JPEG · photos</option><option value="image/png">PNG · transparency</option></select></label>
          <label id="quality-field"><span class="field-label">Quality</span><span class="range-row"><input id="image-quality" type="range" min="45" max="100" value="88" /><span class="range-value" id="image-quality-value">88%</span></span></label>
          <div class="form-actions"><button class="button button-dark" id="image-process" disabled>Make new image <span class="button-arrow" data-lucide="arrow-up-right"></span></button></div>
          <p class="notice" id="image-notice" role="status">Choose a source image to get started.</p>
          <div class="result-box" id="image-result" hidden></div>
          <div class="info-callout">Upscaling makes a larger file with smooth browser resampling. It does not invent detail the original image did not contain.</div>
        </div>
      </section>
    </div>`;

  if (tool === "compress") return `
    <div class="workbench-grid">
      <section class="panel">
        <div class="panel-heading"><h2>Choose an image</h2><span class="step-label">01 / SOURCE</span></div>
        <label class="dropzone" id="compress-drop"><input id="compress-file" type="file" accept="image/jpeg,image/png,image/webp" /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Drop an image here or browse</strong><small>PNG, JPEG, or WebP · up to 100 MB</small></label>
        <div id="compress-chip" class="file-chip"></div>
        <div class="preview-wrap"><canvas id="compress-preview" hidden></canvas><span id="compress-preview-empty" class="preview-empty">Your preview will appear here</span></div>
      </section>
      <section class="panel">
        <div class="panel-heading"><h2>Reduce the file size</h2><span class="step-label">02 / COMPRESS</span></div>
        <div class="form-stack">
          <label><span class="field-label">Output format</span><select class="form-control" id="compress-format"><option value="image/webp">WebP · smaller, keeps transparency</option><option value="image/jpeg">JPEG · works nearly everywhere</option></select></label>
          <label><span class="field-label">Quality</span><span class="range-row"><input id="compress-quality" type="range" min="35" max="95" value="76" /><span class="range-value" id="compress-quality-value">76%</span></span><span class="field-hint">Lower quality usually means a smaller file. Preview the result before using it.</span></label>
          <div class="form-actions"><button class="button button-dark" id="compress-run" disabled><span data-lucide="minimize-2"></span>Compress image <span class="button-arrow" data-lucide="arrow-up-right"></span></button></div>
          <p class="notice" id="compress-notice" role="status">Choose an image to get started.</p>
          <div class="result-box" id="compress-result" hidden></div>
          <div class="info-callout">Compression can make some images larger, especially graphics or files that are already optimized. Your original is never changed.</div>
        </div>
      </section>
    </div>`;

  if (tool === "rotate") return `
    <div class="workbench-grid">
      <section class="panel">
        <div class="panel-heading"><h2>Choose an image</h2><span class="step-label">01 / SOURCE</span></div>
        <label class="dropzone" id="rotate-drop"><input id="rotate-file" type="file" accept="image/*" /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Drop an image here or browse</strong><small>JPEG, PNG, WebP, and formats your browser can open</small></label>
        <div id="rotate-chip" class="file-chip"></div>
        <div class="preview-wrap"><canvas id="rotate-preview" hidden></canvas><span id="rotate-preview-empty" class="preview-empty">Your preview will appear here</span></div>
      </section>
      <section class="panel">
        <div class="panel-heading"><h2>Adjust the orientation</h2><span class="step-label">02 / TRANSFORM</span></div>
        <div class="form-stack">
          <div class="transform-status" id="rotate-status">No changes yet</div>
          <div class="transform-actions"><button class="button button-light" id="rotate-left" disabled><span data-lucide="rotate-ccw"></span>Rotate left</button><button class="button button-light" id="rotate-right" disabled><span data-lucide="rotate-cw"></span>Rotate right</button><button class="button button-light" id="rotate-flip" disabled><span data-lucide="flip-horizontal"></span>Flip horizontally</button></div>
          <div class="form-actions"><button class="button button-dark" id="rotate-run" disabled>Save PNG <span class="button-arrow" data-lucide="arrow-up-right"></span></button><button class="button button-quiet" id="rotate-reset" disabled>Reset</button></div>
          <p class="notice" id="rotate-notice" role="status">Choose an image to get started.</p>
          <div class="result-box" id="rotate-result" hidden></div>
          <div class="info-callout">The output is PNG to preserve transparency. Rotations and flips are applied to a new copy.</div>
        </div>
      </section>
    </div>`;

  if (tool === "background") return `
    <div class="workbench-grid">
      <section class="panel">
        <div class="panel-heading"><h2>Choose an image</h2><span class="step-label">01 / SOURCE</span></div>
        <label class="dropzone" id="bg-drop"><input id="bg-file" type="file" accept="image/*" /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Drop a portrait here or browse</strong><small>JPEG, PNG, or WebP · processed only on this device</small></label>
        <div id="bg-chip" class="file-chip"></div>
        <div class="preview-wrap" id="bg-preview-wrap"><canvas id="bg-preview" hidden></canvas><span id="bg-preview-empty" class="preview-empty">Your portrait preview will appear here</span></div>
      </section>
      <section class="panel">
        <div class="panel-heading"><h2>Portrait cutout</h2><span class="step-label">02 / REMOVE</span></div>
        <div class="form-stack">
          <div class="model-card"><span class="model-card-icon"><span data-lucide="scan-face"></span></span><div><strong>Automatic people detection</strong><p>Finds people, hair, and clothes without sampling a color.</p></div><span class="model-local-pill"><span class="status-dot"></span>ON DEVICE</span></div>
          <label><span class="field-label">Subject threshold</span><span class="range-row"><input id="bg-threshold" type="range" min="24" max="68" value="42" /><span class="range-value" id="bg-threshold-value">42%</span></span><span class="field-hint">Raise this to remove more background. Lower it to keep softer hair or edges.</span></label>
          <label><span class="field-label">Edge softness</span><span class="range-row"><input id="bg-softness" type="range" min="0" max="24" value="10" /><span class="range-value" id="bg-softness-value">10%</span></span><span class="field-hint">A soft transition helps avoid a hard cutout outline.</span></label>
          <div class="form-actions"><button class="button button-dark" id="bg-process" disabled><span data-lucide="wand-sparkles"></span>Remove background <span class="button-arrow" data-lucide="arrow-up-right"></span></button><button class="button button-quiet" id="bg-reset" disabled><span data-lucide="arrow-left"></span>Reset</button></div>
          <p class="notice" id="bg-notice" role="status">Choose a portrait. The local model is included in the offline cache after the first visit.</p>
          <div class="result-box" id="bg-result" hidden></div>
          <div class="info-callout">This model is tuned for people and portraits. It is not a general cutout tool for products, pets, or objects. A transparent PNG keeps the original dimensions.</div>
        </div>
      </section>
    </div>`;

  if (tool === "merge") return `
    <div class="workbench-grid">
      <section class="panel">
        <div class="panel-heading"><h2>Add the PDFs</h2><span class="step-label">01 / SOURCE</span></div>
        <label class="dropzone" id="merge-drop"><input id="merge-files" type="file" accept="application/pdf,.pdf" multiple /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Choose two or more PDFs</strong><small>They are processed locally · no file upload</small></label>
        <div class="file-list" id="merge-list"><div class="empty-list">Your PDFs will appear here. Use the arrows to change their order.</div></div>
      </section>
      <section class="panel">
        <div class="panel-heading"><h2>Make one document</h2><span class="step-label">02 / MERGE</span></div>
        <div class="form-stack">
          <label><span class="field-label">Output file name</span><input class="form-control" id="merge-name" type="text" value="combined-document.pdf" /></label>
          <div class="info-callout">Pages are copied in the order shown on the left. Password-protected PDFs need to be unlocked before they can be used here.</div>
          <div class="form-actions"><button class="button button-dark" id="merge-run" disabled>Merge PDFs <span class="button-arrow" data-lucide="arrow-up-right"></span></button></div>
          <p class="notice" id="merge-notice" role="status">Add at least two PDF files.</p>
          <div class="result-box" id="merge-result" hidden></div>
        </div>
      </section>
    </div>`;

  if (tool === "split") return `
    <div class="workbench-grid">
      <section class="panel">
        <div class="panel-heading"><h2>Choose one PDF</h2><span class="step-label">01 / SOURCE</span></div>
        <label class="dropzone" id="split-drop"><input id="split-file" type="file" accept="application/pdf,.pdf" /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Drop a PDF here or browse</strong><small>Choose which pages you want to keep</small></label>
        <div id="split-chip" class="file-chip"></div>
        <div class="info-callout" id="split-page-info">Page count will appear here after the PDF is loaded.</div>
      </section>
      <section class="panel">
        <div class="panel-heading"><h2>Choose pages</h2><span class="step-label">02 / EXTRACT</span></div>
        <div class="form-stack">
          <label><span class="field-label">Page numbers or ranges</span><input class="form-control" id="split-range" type="text" placeholder="Example: 1-3, 6, 9-10" /><span class="field-hint">Leave blank to use every page. Page numbers start at 1.</span></label>
          <label class="inline-field"><input id="split-separate" type="checkbox" /> Save each selected page as its own PDF</label>
          <div class="form-actions"><button class="button button-dark" id="split-run" disabled>Extract pages <span class="button-arrow" data-lucide="arrow-up-right"></span></button></div>
          <p class="notice" id="split-notice" role="status">Choose a PDF to get started.</p>
          <div class="result-box" id="split-results" hidden></div>
          <div class="info-callout">The page order follows the order you enter. For example, “4, 1-2” puts page 4 first, then pages 1 and 2.</div>
        </div>
      </section>
    </div>`;

  return `
    <div class="workbench-grid">
      <section class="panel">
        <div class="panel-heading"><h2>Add pictures</h2><span class="step-label">01 / SOURCE</span></div>
        <label class="dropzone" id="imagepdf-drop"><input id="imagepdf-files" type="file" accept="image/*" multiple /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Choose one or more images</strong><small>Each image becomes a page in the PDF</small></label>
        <div class="file-list" id="imagepdf-list"><div class="empty-list">Your images will appear here. Use the arrows to set page order.</div></div>
      </section>
      <section class="panel">
        <div class="panel-heading"><h2>Build the document</h2><span class="step-label">02 / EXPORT</span></div>
        <div class="form-stack">
          <label><span class="field-label">Output file name</span><input class="form-control" id="imagepdf-name" type="text" value="images.pdf" /></label>
          <label><span class="field-label">Page size</span><select class="form-control" id="imagepdf-size"><option value="a4">A4</option><option value="letter">US Letter</option><option value="fit">Fit each page to its image</option></select></label>
          <div class="info-callout">Pictures are centered on white pages and scaled to fit. This is handy for scans, receipts, and photo sheets.</div>
          <div class="form-actions"><button class="button button-dark" id="imagepdf-run" disabled>Create PDF <span class="button-arrow" data-lucide="arrow-up-right"></span></button></div>
          <p class="notice" id="imagepdf-notice" role="status">Add at least one image.</p>
          <div class="result-box" id="imagepdf-result" hidden></div>
        </div>
      </section>
    </div>`;
}

function showHome() {
  if (!$("[data-view='tool']").hidden) releaseBlobLinks($("#tool-body"));
  $("[data-view='home']").hidden = false;
  $("[data-view='tool']").hidden = true;
  history.replaceState(null, "", location.pathname + location.search + "#home");
  applyToolFilters();
}

function showTool(tool) {
  const info = TOOL_INFO[tool];
  if (!info) return;
  $("[data-view='home']").hidden = true;
  $("[data-view='tool']").hidden = false;
  releaseBlobLinks($("#tool-body"));
  $("#tool-kicker").textContent = info.kicker;
  $("#tool-title").textContent = info.title;
  $("#tool-description").textContent = info.description;
  $("#tool-body").innerHTML = templateFor(tool);
  decorateLucideIcons($("#tool-body"));
  nameUnlabeledTextareas($("#tool-body"), info.title);
  history.replaceState(null, "", `${location.pathname}${location.search}#${tool}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
  initTool(tool);
  syncRangeControls($("#tool-body"));
}

function syncRangeControl(range) {
  const minimum = Number(range.min || 0);
  const maximum = Number(range.max || 100);
  const current = Number(range.value || minimum);
  const percent = maximum > minimum ? Math.min(100, Math.max(0, (current - minimum) / (maximum - minimum) * 100)) : 0;
  range.style.setProperty("--range-progress", `${percent}%`);
}

function syncRangeControls(root = document) {
  root.querySelectorAll('input[type="range"]').forEach(syncRangeControl);
}

function nameUnlabeledTextareas(root, title) {
  root.querySelectorAll("textarea").forEach((textarea) => {
    if (textarea.labels?.length || textarea.hasAttribute("aria-label") || textarea.hasAttribute("aria-labelledby")) return;
    const heading = textarea.closest(".panel")?.querySelector(".panel-heading h2")?.textContent.trim() || title;
    const output = textarea.readOnly || /(?:output|result)$/.test(textarea.id);
    textarea.setAttribute("aria-label", `${heading} ${output ? "result" : "input"}`);
  });
}

function wireDropzone(input, zone, onFiles) {
  if (!input || !zone) return;
  input.addEventListener("change", () => {
    const files = [...input.files];
    if (files.length) onFiles(files);
    input.value = "";
  });
  for (const eventName of ["dragenter", "dragover"]) {
    zone.addEventListener(eventName, (event) => { event.preventDefault(); zone.classList.add("is-dragover"); });
  }
  for (const eventName of ["dragleave", "drop"]) {
    zone.addEventListener(eventName, (event) => { event.preventDefault(); zone.classList.remove("is-dragover"); });
  }
  zone.addEventListener("drop", (event) => {
    const files = [...(event.dataTransfer?.files || [])];
    if (files.length) onFiles(files);
  });
}

async function decodeImage(file) {
  if (!file.type.startsWith("image/")) throw new Error("That file does not look like an image your browser can open.");
  if (file.size > 100 * 1024 * 1024) throw new Error("This image is over 100 MB. Choose a smaller file to avoid running out of browser memory.");
  const bitmap = await createImageBitmap(file);
  if (bitmap.width * bitmap.height > 30_000_000) {
    bitmap.close();
    throw new Error("This image is very large. Resize it with another local image app first, then try again.");
  }
  return bitmap;
}

function canvasBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Your browser could not create that image format.")), type, quality);
  });
}

function initTool(tool) {
  if (window.initToolishExtraTool?.(tool)) return;
  if (tool === "image") initImageTool();
  else if (tool === "compress") initCompressionTool();
  else if (tool === "rotate") initRotateTool();
  else if (tool === "background") initBackgroundTool();
  else if (tool === "merge") initMergeTool();
  else if (tool === "split") initSplitTool();
  else initImagePdfTool();
}

function initImageTool() {
  const fileInput = $("#image-file");
  const canvas = $("#image-preview");
  const ctx = canvas.getContext("2d", { alpha: true });
  const widthInput = $("#image-width");
  const heightInput = $("#image-height");
  const lock = $("#image-lock");
  const scale = $("#image-scale");
  const format = $("#image-format");
  const quality = $("#image-quality");
  const qualityValue = $("#image-quality-value");
  const processButton = $("#image-process");
  const notice = $("#image-notice");
  const result = $("#image-result");
  let sourceFile = null;
  let bitmap = null;
  let aspect = 1;

  const toggleQuality = () => { $("#quality-field").hidden = format.value === "image/png"; };
  format.addEventListener("change", toggleQuality);
  toggleQuality();
  quality.addEventListener("input", () => { qualityValue.textContent = `${quality.value}%`; });
  widthInput.addEventListener("input", () => {
    scale.value = "custom";
    if (lock.checked && aspect && widthInput.value) heightInput.value = Math.max(1, Math.round(Number(widthInput.value) / aspect));
  });
  heightInput.addEventListener("input", () => {
    scale.value = "custom";
    if (lock.checked && aspect && heightInput.value) widthInput.value = Math.max(1, Math.round(Number(heightInput.value) * aspect));
  });
  scale.addEventListener("change", () => {
    if (!bitmap || scale.value === "custom") return;
    widthInput.value = Math.max(1, Math.round(bitmap.width * Number(scale.value)));
    heightInput.value = Math.max(1, Math.round(bitmap.height * Number(scale.value)));
  });

  const load = async (files) => {
    const file = files[0];
    if (!file) return;
    try {
      const nextBitmap = await decodeImage(file);
      bitmap?.close();
      bitmap = nextBitmap;
      sourceFile = file;
      aspect = bitmap.width / bitmap.height;
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0);
      canvas.hidden = false;
      $("#image-preview-empty").hidden = true;
      $("#image-chip").textContent = `${file.name} · ${bitmap.width} × ${bitmap.height} · ${prettySize(file.size)}`;
      widthInput.value = bitmap.width;
      heightInput.value = bitmap.height;
      scale.value = "1";
      releaseBlobLinks(result);
      result.hidden = true;
      processButton.disabled = false;
      setNotice(notice, "Ready. Change the size or format, then make your copy.");
    } catch (error) {
      setNotice(notice, bitmap ? `${error.message} Your previous image is still loaded.` : error.message, "error");
    }
  };
  wireDropzone(fileInput, $("#image-drop"), load);

  processButton.addEventListener("click", async () => {
    if (!bitmap || !sourceFile) return;
    const width = Number(widthInput.value);
    const height = Number(heightInput.value);
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 12000 || height > 12000) {
      setNotice(notice, "Use whole pixel dimensions from 1 to 12,000.", "error");
      return;
    }
    if (width * height > 50_000_000) {
      setNotice(notice, "That output would be very large. Try a smaller size.", "error");
      return;
    }
    processButton.disabled = true;
    setNotice(notice, "Working locally…");
    try {
      const outputCanvas = document.createElement("canvas");
      outputCanvas.width = width;
      outputCanvas.height = height;
      const outputCtx = outputCanvas.getContext("2d", { alpha: format.value === "image/png" });
      if (format.value === "image/jpeg") { outputCtx.fillStyle = "#fff"; outputCtx.fillRect(0, 0, width, height); }
      outputCtx.imageSmoothingEnabled = true;
      outputCtx.imageSmoothingQuality = "high";
      outputCtx.drawImage(bitmap, 0, 0, width, height);
      const blob = await canvasBlob(outputCanvas, format.value, Number(quality.value) / 100);
      const extension = blob.type === "image/png" ? "png" : blob.type === "image/jpeg" ? "jpg" : "webp";
      const name = `${cleanName(sourceFile.name)}-${width}x${height}.${extension}`;
      makeResult(result, blob, name, `${width} × ${height} · ${prettySize(blob.size)}`);
      setNotice(notice, "Finished. The original file is still unchanged.", "success");
      toast("Your new image is ready.");
    } catch (error) {
      setNotice(notice, error.message || "Could not process this image.", "error");
    } finally {
      processButton.disabled = false;
    }
  });
}

function drawScaledImage(canvas, bitmap, maxDimension = 1200) {
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d", { alpha: true });
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
}

function initCompressionTool() {
  const fileInput = $("#compress-file");
  const canvas = $("#compress-preview");
  const format = $("#compress-format");
  const quality = $("#compress-quality");
  const qualityValue = $("#compress-quality-value");
  const run = $("#compress-run");
  const notice = $("#compress-notice");
  const result = $("#compress-result");
  let sourceFile = null;
  let bitmap = null;

  const load = async (incoming) => {
    const file = incoming[0];
    if (!file) return;
    try {
      const nextBitmap = await decodeImage(file);
      bitmap?.close();
      bitmap = nextBitmap;
      sourceFile = file;
      drawScaledImage(canvas, bitmap);
      canvas.hidden = false;
      $("#compress-preview-empty").hidden = true;
      $("#compress-chip").textContent = `${file.name} · ${bitmap.width} × ${bitmap.height} · ${prettySize(file.size)}`;
      releaseBlobLinks(result);
      result.hidden = true;
      run.disabled = false;
      setNotice(notice, "Ready. Pick a format and quality, then compress a copy.");
    } catch (error) {
      setNotice(notice, bitmap ? `${error.message || "Could not open this image."} The previous image is still selected.` : error.message || "Could not open this image.", "error");
    }
  };
  wireDropzone(fileInput, $("#compress-drop"), load);
  quality.addEventListener("input", () => { qualityValue.textContent = `${quality.value}%`; });

  run.addEventListener("click", async () => {
    if (!bitmap || !sourceFile) return;
    run.disabled = true;
    setNotice(notice, "Compressing on this device…");
    try {
      const output = document.createElement("canvas");
      output.width = bitmap.width;
      output.height = bitmap.height;
      const ctx = output.getContext("2d", { alpha: format.value === "image/webp" });
      if (format.value === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, output.width, output.height); }
      ctx.drawImage(bitmap, 0, 0);
      const blob = await canvasBlob(output, format.value, Number(quality.value) / 100);
      const extension = blob.type === "image/png" ? "png" : blob.type === "image/jpeg" ? "jpg" : "webp";
      const difference = sourceFile.size - blob.size;
      const percent = Math.round(Math.abs(difference) / Math.max(sourceFile.size, 1) * 100);
      const comparison = difference > 0
        ? `${percent}% smaller · ${prettySize(sourceFile.size)} → ${prettySize(blob.size)}`
        : difference < 0
          ? `${percent}% larger · ${prettySize(sourceFile.size)} → ${prettySize(blob.size)}`
          : `Same size · ${prettySize(blob.size)}`;
      makeResult(result, blob, `${cleanName(sourceFile.name)}-compressed.${extension}`, comparison);
      setNotice(notice, difference > 0 ? "Done. The new copy is smaller." : "Done. This version is not smaller; try another format or lower quality.", "success");
      toast("Your compressed image is ready.");
    } catch (error) {
      setNotice(notice, error.message || "Could not compress this image.", "error");
    } finally {
      run.disabled = !bitmap;
    }
  });
}

function paintTransformed(canvas, bitmap, rotation, flipX, maxDimension = Infinity) {
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const sourceWidth = Math.max(1, Math.round(bitmap.width * scale));
  const sourceHeight = Math.max(1, Math.round(bitmap.height * scale));
  const swapsAxes = rotation % 180 !== 0;
  canvas.width = swapsAxes ? sourceHeight : sourceWidth;
  canvas.height = swapsAxes ? sourceWidth : sourceHeight;
  const ctx = canvas.getContext("2d", { alpha: true });
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rotation * Math.PI / 180);
  ctx.scale(flipX ? -1 : 1, 1);
  ctx.drawImage(bitmap, -sourceWidth / 2, -sourceHeight / 2, sourceWidth, sourceHeight);
}

function initRotateTool() {
  const fileInput = $("#rotate-file");
  const canvas = $("#rotate-preview");
  const left = $("#rotate-left");
  const right = $("#rotate-right");
  const flip = $("#rotate-flip");
  const run = $("#rotate-run");
  const reset = $("#rotate-reset");
  const notice = $("#rotate-notice");
  const result = $("#rotate-result");
  let sourceFile = null;
  let bitmap = null;
  let rotation = 0;
  let flipX = false;

  const render = () => {
    if (!bitmap) return;
    paintTransformed(canvas, bitmap, rotation, flipX, 1200);
    canvas.hidden = false;
    $("#rotate-preview-empty").hidden = true;
    const pieces = [];
    if (rotation) pieces.push(`${rotation}° clockwise`);
    if (flipX) pieces.push("mirrored");
    $("#rotate-status").textContent = pieces.length ? pieces.join(" · ") : "No changes yet";
    flip.setAttribute("aria-pressed", String(flipX));
    reset.disabled = rotation === 0 && !flipX;
    releaseBlobLinks(result);
    result.hidden = true;
  };

  const load = async (incoming) => {
    const file = incoming[0];
    if (!file) return;
    try {
      const nextBitmap = await decodeImage(file);
      bitmap?.close();
      bitmap = nextBitmap;
      sourceFile = file;
      rotation = 0;
      flipX = false;
      $("#rotate-chip").textContent = `${file.name} · ${bitmap.width} × ${bitmap.height}`;
      [left, right, flip, run].forEach((button) => { button.disabled = false; });
      render();
      setNotice(notice, "Ready. Adjust the image, then save a PNG copy.");
    } catch (error) {
      setNotice(notice, bitmap ? `${error.message || "Could not open this image."} The previous image is still selected.` : error.message || "Could not open this image.", "error");
    }
  };
  wireDropzone(fileInput, $("#rotate-drop"), load);
  left.addEventListener("click", () => { rotation = (rotation + 270) % 360; render(); });
  right.addEventListener("click", () => { rotation = (rotation + 90) % 360; render(); });
  flip.addEventListener("click", () => { flipX = !flipX; render(); });
  reset.addEventListener("click", () => { rotation = 0; flipX = false; render(); setNotice(notice, "Original orientation restored."); });
  run.addEventListener("click", async () => {
    if (!bitmap || !sourceFile) return;
    run.disabled = true;
    setNotice(notice, "Preparing the PNG on this device…");
    try {
      const output = document.createElement("canvas");
      paintTransformed(output, bitmap, rotation, flipX);
      const blob = await canvasBlob(output, "image/png");
      const orientation = rotation || flipX ? ` · ${rotation}°${flipX ? " · mirrored" : ""}` : " · unchanged orientation";
      makeResult(result, blob, `${cleanName(sourceFile.name)}-edited.png`, `${output.width} × ${output.height}${orientation} · ${prettySize(blob.size)}`);
      setNotice(notice, "Done. The original file is still unchanged.", "success");
      toast("Your rotated image is ready.");
    } catch (error) {
      setNotice(notice, error.message || "Could not rotate this image.", "error");
    } finally {
      run.disabled = !bitmap;
    }
  });
}

async function getImageSegmenter() {
  if (!imageSegmenterPromise) {
    imageSegmenterPromise = (async () => {
      const { FilesetResolver, ImageSegmenter } = await import(new URL("./vendor/mediapipe/vision_bundle.mjs", document.baseURI));
      const wasm = await FilesetResolver.forVisionTasks(new URL("./vendor/mediapipe/wasm/", document.baseURI).href, false);
      return ImageSegmenter.createFromOptions(wasm, {
        baseOptions: {
          modelAssetPath: new URL("./vendor/mediapipe/models/selfie_multiclass_256x256.tflite", document.baseURI).href,
          delegate: "CPU",
        },
        runningMode: "IMAGE",
        outputConfidenceMasks: true,
        outputCategoryMask: false,
      });
    })().catch((error) => {
      imageSegmenterPromise = null;
      throw error;
    });
  }
  return imageSegmenterPromise;
}

function smoothstep(low, high, value) {
  if (high <= low) return value >= high ? 1 : 0;
  const position = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return position * position * (3 - 2 * position);
}

function initBackgroundTool() {
  const input = $("#bg-file");
  const canvas = $("#bg-preview");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const processButton = $("#bg-process");
  const resetButton = $("#bg-reset");
  const threshold = $("#bg-threshold");
  const softness = $("#bg-softness");
  const notice = $("#bg-notice");
  const result = $("#bg-result");
  let bitmap = null;
  let file = null;
  let busy = false;

  const updateControls = () => {
    $("#bg-threshold-value").textContent = `${threshold.value}%`;
    $("#bg-softness-value").textContent = `${softness.value}%`;
  };
  threshold.addEventListener("input", updateControls);
  softness.addEventListener("input", updateControls);
  updateControls();

  const load = async (files) => {
    if (busy) {
      setNotice(notice, "The cutout is still running. Wait for it to finish before replacing the image.", "error");
      return;
    }
    try {
      const nextBitmap = await decodeImage(files[0]);
      if (bitmap) bitmap.close();
      bitmap = nextBitmap;
      file = files[0];
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0);
      canvas.hidden = false;
      $("#bg-preview-empty").hidden = true;
      $("#bg-chip").textContent = `${file.name} · ${bitmap.width} × ${bitmap.height} · ${prettySize(file.size)}`;
      processButton.disabled = false;
      resetButton.disabled = false;
      result.hidden = true;
      releaseBlobLinks(result);
      setNotice(notice, "Ready. Remove the background to create a transparent PNG.");
    } catch (error) {
      setNotice(notice, bitmap ? `${error.message || "Could not open this image."} The previous image is still selected.` : error.message || "Could not open this image.", "error");
    }
  };
  wireDropzone(input, $("#bg-drop"), load);

  resetButton.addEventListener("click", () => {
    if (!bitmap) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0);
    releaseBlobLinks(result);
    result.hidden = true;
    processButton.disabled = false;
    setNotice(notice, "Original image restored. Adjust the edge controls or run the cutout again.");
  });

  processButton.addEventListener("click", async () => {
    if (!bitmap || !file) return;
    const sourceBitmap = bitmap;
    const sourceFile = file;
    const width = sourceBitmap.width;
    const height = sourceBitmap.height;
    const total = width * height;
    if (total > 12_000_000) {
      setNotice(notice, "This image is too large for a safe cutout in this browser tab. Resize a copy first.", "error");
      return;
    }

    processButton.disabled = true;
    resetButton.disabled = true;
    input.disabled = true;
    busy = true;
    setNotice(notice, "Starting the on-device portrait model…");
    await new Promise((resolve) => setTimeout(resolve, 0));
    try {
      const segmenter = await getImageSegmenter();
      setNotice(notice, "Finding people and separating the background…");
      await new Promise((resolve) => setTimeout(resolve, 0));
      const prediction = segmenter.segment(sourceBitmap);
      let backgroundMask;
      let maskWidth;
      let maskHeight;
      try {
        const labels = segmenter.getLabels();
        const backgroundIndex = labels.findIndex((label) => label.toLowerCase().includes("background"));
        const mask = prediction.confidenceMasks?.[backgroundIndex];
        if (backgroundIndex < 0 || !mask) throw new Error("The portrait model did not return a background mask.");
        backgroundMask = new Float32Array(mask.getAsFloat32Array());
        maskWidth = mask.width;
        maskHeight = mask.height;
      } finally {
        prediction.close();
      }

      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(sourceBitmap, 0, 0);
      const image = ctx.getImageData(0, 0, width, height);
      const data = image.data;
      const scaleX = maskWidth / width;
      const scaleY = maskHeight / height;
      const cut = Number(threshold.value) / 100;
      const feather = Number(softness.value) / 100;
      const low = Math.max(0, cut - feather / 2);
      const high = Math.min(1, cut + feather / 2);
      const chunkSize = 65_536;

      for (let start = 0; start < total; start += chunkSize) {
        const stop = Math.min(total, start + chunkSize);
        for (let index = start; index < stop; index += 1) {
          const x = index % width;
          const y = Math.floor(index / width);
          const maskX = Math.max(0, Math.min(maskWidth - 1, (x + 0.5) * scaleX - 0.5));
          const maskY = Math.max(0, Math.min(maskHeight - 1, (y + 0.5) * scaleY - 0.5));
          const left = Math.floor(maskX);
          const top = Math.floor(maskY);
          const right = Math.min(maskWidth - 1, left + 1);
          const bottom = Math.min(maskHeight - 1, top + 1);
          const horizontal = maskX - left;
          const vertical = maskY - top;
          const upper = backgroundMask[top * maskWidth + left] * (1 - horizontal) + backgroundMask[top * maskWidth + right] * horizontal;
          const lower = backgroundMask[bottom * maskWidth + left] * (1 - horizontal) + backgroundMask[bottom * maskWidth + right] * horizontal;
          const subjectConfidence = Math.max(0, Math.min(1, 1 - (upper * (1 - vertical) + lower * vertical)));
          const alpha = smoothstep(low, high, subjectConfidence);
          data[index * 4 + 3] = Math.round(data[index * 4 + 3] * alpha);
        }
        if (stop < total) {
          setNotice(notice, `Refining the edge… ${Math.round(stop / total * 100)}%`);
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }
      ctx.putImageData(image, 0, 0);
      const blob = await canvasBlob(canvas, "image/png");
      const filename = `${cleanName(sourceFile.name)}-cutout.png`;
      makeResult(result, blob, filename, `Transparent PNG · ${prettySize(blob.size)}`);
      setNotice(notice, "Done. Check the edge against the checkerboard, then download the PNG.", "success");
      toast("Portrait cutout is ready.");
    } catch (error) {
      setNotice(notice, error.message || "The local portrait model could not run. Reload the page while online to cache its files, then try again.", "error");
    } finally {
      busy = false;
      input.disabled = false;
      processButton.disabled = !bitmap;
      resetButton.disabled = !bitmap;
    }
  });
}

function renderPdfList(files, list, onMove, onRemove) {
  list.replaceChildren();
  if (!files.length) {
    const empty = document.createElement("div");
    empty.className = "empty-list";
    empty.textContent = "Your files will appear here. Use the arrows to reorder or remove a file.";
    list.append(empty);
    return;
  }
  files.forEach((file, index) => {
    const row = document.createElement("div");
    row.className = "file-row";
    const name = document.createElement("span");
    name.className = "file-row-name";
    name.textContent = file.name;
    const meta = document.createElement("span");
    meta.className = "file-row-meta";
    meta.textContent = prettySize(file.size);
    const up = document.createElement("button");
    up.className = "mini-button";
    up.type = "button";
    up.setAttribute("aria-label", `Move ${file.name} up`);
    up.dataset.lucide = "arrow-up";
    up.disabled = index === 0;
    up.addEventListener("click", () => onMove(index, -1));
    const down = document.createElement("button");
    down.className = "mini-button";
    down.type = "button";
    down.setAttribute("aria-label", `Move ${file.name} down`);
    down.dataset.lucide = "arrow-down";
    down.disabled = index === files.length - 1;
    down.addEventListener("click", () => onMove(index, 1));
    row.append(name, meta, up, down);
    if (onRemove) {
      const remove = document.createElement("button");
      remove.className = "mini-button";
      remove.type = "button";
      remove.setAttribute("aria-label", `Remove ${file.name}`);
      remove.dataset.lucide = "x";
      remove.addEventListener("click", () => onRemove(index));
      row.append(remove);
    }
    list.append(row);
  });
  decorateLucideIcons(list);
}

function initMergeTool() {
  const input = $("#merge-files");
  const list = $("#merge-list");
  const run = $("#merge-run");
  const notice = $("#merge-notice");
  const result = $("#merge-result");
  let files = [];
  const update = () => {
    renderPdfList(files, list, (index, delta) => {
      const next = index + delta;
      [files[index], files[next]] = [files[next], files[index]];
      releaseBlobLinks(result); result.hidden = true;
      update();
    }, (index) => { files.splice(index, 1); releaseBlobLinks(result); result.hidden = true; update(); });
    run.disabled = files.length < 2;
    setNotice(notice, files.length < 2 ? "Add at least two PDF files." : `${files.length} PDFs ready in this order.`);
  };
  wireDropzone(input, $("#merge-drop"), (incoming) => {
    const pdfs = incoming.filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
    if (!pdfs.length) { setNotice(notice, "Choose PDF files to merge.", "error"); return; }
    files = [...files, ...pdfs];
    releaseBlobLinks(result);
    result.hidden = true;
    update();
  });
  update();
  run.addEventListener("click", async () => {
    if (!pdf() || files.length < 2) {
      setNotice(notice, "The bundled PDF helper did not load. Refresh this page and try again.", "error");
      return;
    }
    run.disabled = true;
    setNotice(notice, "Combining pages on this device…");
    try {
      const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
      if (totalBytes > maxPdfBytes) throw new Error("These PDFs exceed the 250 MB combined browser memory limit.");
      const output = await pdf().create();
      let pageTotal = 0;
      for (const file of files) {
        const source = await pdf().load(await file.arrayBuffer(), { updateMetadata: false });
        const pages = await output.copyPages(source, source.getPageIndices());
        pages.forEach((page) => output.addPage(page));
        pageTotal += pages.length;
      }
      const bytes = await output.save();
      let filename = $("#merge-name").value.trim() || "combined-document.pdf";
      filename = filename.replace(/\.pdf$/i, "") + ".pdf";
      makeResult(result, new Blob([bytes], { type: "application/pdf" }), filename, `${pageTotal} pages · ${prettySize(bytes.length)}`);
      setNotice(notice, "Finished. Your source PDFs were left as they were.", "success");
      toast("Merged PDF is ready.");
    } catch (error) {
      setNotice(notice, error.message || "Could not merge these PDFs. One may be encrypted or damaged.", "error");
    } finally { run.disabled = files.length < 2; }
  });
}

function parsePageSelection(text, count) {
  if (!text.trim()) return Array.from({ length: count }, (_, index) => index);
  const pages = [];
  for (const raw of text.split(",")) {
    const token = raw.trim();
    const match = token.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error(`“${token || raw}” is not a page number or range. Use a format like 1-3, 6.`);
    const first = Number(match[1]);
    const last = Number(match[2] || match[1]);
    if (first < 1 || last < first || last > count) throw new Error(`Pages must be in the range 1 to ${count}.`);
    for (let page = first; page <= last; page += 1) if (!pages.includes(page - 1)) pages.push(page - 1);
  }
  return pages;
}

function initSplitTool() {
  const input = $("#split-file");
  const run = $("#split-run");
  const notice = $("#split-notice");
  const results = $("#split-results");
  let file = null;
  let pageCount = 0;
  wireDropzone(input, $("#split-drop"), async (incoming) => {
    const candidate = incoming.find((item) => item.type === "application/pdf" || item.name.toLowerCase().endsWith(".pdf"));
    if (!candidate) { setNotice(notice, "Choose one PDF file.", "error"); return; }
    releaseBlobLinks(results);
    results.replaceChildren();
    results.hidden = true;
    file = null;
    pageCount = 0;
    run.disabled = true;
    try {
      if (candidate.size > maxPdfBytes) throw new Error("This PDF exceeds the 250 MB browser memory limit.");
      setNotice(notice, "Reading page count…");
      const source = await pdf().load(await candidate.arrayBuffer(), { updateMetadata: false });
      file = candidate;
      pageCount = source.getPageCount();
      $("#split-chip").textContent = `${file.name} · ${pageCount} ${pageCount === 1 ? "page" : "pages"} · ${prettySize(file.size)}`;
      $("#split-page-info").textContent = `This PDF has ${pageCount} ${pageCount === 1 ? "page" : "pages"}. Choose a range or leave it blank to keep all pages.`;
      run.disabled = false;
      results.hidden = true;
      setNotice(notice, "Ready. Enter pages to keep, or leave the field blank.");
    } catch (error) { file = null; pageCount = 0; run.disabled = true; setNotice(notice, error.message || "Could not read this PDF. It may be encrypted.", "error"); }
  });
  run.addEventListener("click", async () => {
    if (!file || !pdf()) return;
    run.disabled = true;
    releaseBlobLinks(results);
    results.replaceChildren();
    results.hidden = false;
    setNotice(notice, "Extracting pages on this device…");
    try {
      const source = await pdf().load(await file.arrayBuffer(), { updateMetadata: false });
      const selected = parsePageSelection($("#split-range").value, pageCount);
      if (!selected.length) throw new Error("Choose at least one page.");
      const basename = cleanName(file.name);
      if ($("#split-separate").checked) {
        for (const index of selected) {
          const output = await pdf().create();
          const [page] = await output.copyPages(source, [index]);
          output.addPage(page);
          const bytes = await output.save();
          addDownloadResult(results, new Blob([bytes], { type: "application/pdf" }), `${basename}-page-${index + 1}.pdf`, prettySize(bytes.length));
        }
        setNotice(notice, `${selected.length} page file${selected.length === 1 ? "" : "s"} ready to download.`, "success");
      } else {
        const output = await pdf().create();
        const pages = await output.copyPages(source, selected);
        pages.forEach((page) => output.addPage(page));
        const bytes = await output.save();
        const blob = new Blob([bytes], { type: "application/pdf" });
        makeResult(results, blob, `${basename}-selected-pages.pdf`, `${selected.length} pages · ${prettySize(bytes.length)}`);
        setNotice(notice, `${selected.length} page${selected.length === 1 ? "" : "s"} ready.`, "success");
      }
      toast("Extracted PDF pages are ready.");
    } catch (error) { results.hidden = true; setNotice(notice, error.message || "Could not extract these pages.", "error"); }
    finally { run.disabled = false; }
  });
}

function initImagePdfTool() {
  const input = $("#imagepdf-files");
  const list = $("#imagepdf-list");
  const run = $("#imagepdf-run");
  const notice = $("#imagepdf-notice");
  const result = $("#imagepdf-result");
  let files = [];
  const update = () => {
    renderPdfList(files, list, (index, delta) => {
      const next = index + delta;
      [files[index], files[next]] = [files[next], files[index]];
      releaseBlobLinks(result); result.hidden = true;
      update();
    }, (index) => { files.splice(index, 1); releaseBlobLinks(result); result.hidden = true; update(); });
    run.disabled = files.length === 0;
    setNotice(notice, files.length ? `${files.length} image${files.length === 1 ? "" : "s"} ready in this page order.` : "Add at least one image.");
  };
  wireDropzone(input, $("#imagepdf-drop"), (incoming) => {
    const images = incoming.filter((file) => file.type.startsWith("image/"));
    if (!images.length) { setNotice(notice, "Choose images your browser can open.", "error"); return; }
    files = [...files, ...images];
    releaseBlobLinks(result);
    result.hidden = true;
    update();
  });
  update();
  run.addEventListener("click", async () => {
    if (!pdf() || files.length === 0) return;
    run.disabled = true;
    setNotice(notice, "Building pages on this device…");
    try {
      const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
      if (totalBytes > maxPdfBytes) throw new Error("These images exceed the 250 MB combined browser memory limit.");
      const output = await pdf().create();
      const sizeChoice = $("#imagepdf-size").value;
      let totalPixels = 0;
      for (const file of files) {
        const bitmap = await decodeImage(file);
        totalPixels += bitmap.width * bitmap.height;
        if (totalPixels > 60_000_000) { bitmap.close(); throw new Error("These images exceed the 60 million pixel combined browser limit. Choose fewer or smaller images."); }
        const imageCanvas = document.createElement("canvas");
        imageCanvas.width = bitmap.width;
        imageCanvas.height = bitmap.height;
        const imageCtx = imageCanvas.getContext("2d");
        imageCtx.fillStyle = "#fff";
        imageCtx.fillRect(0, 0, imageCanvas.width, imageCanvas.height);
        imageCtx.drawImage(bitmap, 0, 0);
        bitmap.close();
        const jpeg = await canvasBlob(imageCanvas, "image/jpeg", 0.94);
        const embedded = await output.embedJpg(await jpeg.arrayBuffer());
        let pageWidth = 595.28;
        let pageHeight = 841.89;
        if (sizeChoice === "letter") { pageWidth = 612; pageHeight = 792; }
        else if (sizeChoice === "fit") {
          const ratio = imageCanvas.width / imageCanvas.height;
          if (ratio >= 1) { pageWidth = 842; pageHeight = 842 / ratio; }
          else { pageHeight = 842; pageWidth = 842 * ratio; }
        }
        const margin = sizeChoice === "fit" ? 0 : 26;
        const maxWidth = pageWidth - margin * 2;
        const maxHeight = pageHeight - margin * 2;
        const scale = Math.min(maxWidth / embedded.width, maxHeight / embedded.height);
        const drawWidth = embedded.width * scale;
        const drawHeight = embedded.height * scale;
        const page = output.addPage([pageWidth, pageHeight]);
        page.drawImage(embedded, { x: (pageWidth - drawWidth) / 2, y: (pageHeight - drawHeight) / 2, width: drawWidth, height: drawHeight });
      }
      const bytes = await output.save();
      let filename = $("#imagepdf-name").value.trim() || "images.pdf";
      filename = filename.replace(/\.pdf$/i, "") + ".pdf";
      makeResult(result, new Blob([bytes], { type: "application/pdf" }), filename, `${files.length} pages · ${prettySize(bytes.length)}`);
      setNotice(notice, "Finished. The original images were left unchanged.", "success");
      toast("Your image PDF is ready.");
    } catch (error) { setNotice(notice, error.message || "Could not create this PDF.", "error"); }
    finally { run.disabled = files.length === 0; }
  });
}

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  if (target.closest("[data-browse-tools]")) {
    $("#toolbox").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const openTool = target.closest("[data-open-tool]");
  if (openTool) { showTool(openTool.dataset.openTool); return; }
  const categoryButton = target.closest("[data-category-filter]");
  if (categoryButton) {
    const fromTopbar = Boolean(categoryButton.closest(".site-nav"));
    const selectedCategory = categoryButton.dataset.categoryFilter;
    $$("[data-category-filter]").forEach((button) => {
      const active = button.dataset.categoryFilter === selectedCategory;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (fromTopbar && !$(`[data-view='tool']`).hidden) showHome();
    else applyToolFilters();
    if (fromTopbar) $("#toolbox").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (target.closest("[data-home-link]")) { event.preventDefault(); showHome(); return; }
  if (target.closest("[data-about]")) $("#about-dialog").showModal();
  if (target.closest("[data-close-about]")) $("#about-dialog").close();
});

document.addEventListener("input", (event) => {
  if (event.target instanceof HTMLInputElement && event.target.type === "range") syncRangeControl(event.target);
});

function applyToolFilters() {
  const query = $("#tool-search").value.trim().toLocaleLowerCase();
  const category = $("[data-category-filter].active")?.dataset.categoryFilter || "all";
  let visible = 0;
  $$(".tool-card").forEach((card) => {
    const matchesCategory = category === "all" || card.dataset.category === category;
    const searchable = `${card.textContent} ${card.dataset.search || ""}`.toLocaleLowerCase();
    const matchesQuery = !query || query.split(/\s+/).every((term) => searchable.includes(term));
    const matches = matchesCategory && matchesQuery;
    card.hidden = !matches;
    if (matches) visible += 1;
  });
  $("#tool-count").textContent = `${visible} ${visible === 1 ? "tool" : "tools"}`;
  $("#search-empty").hidden = visible !== 0;
}

const toolSearch = $("#tool-search");
toolSearch.addEventListener("input", () => {
  if (toolSearch.value.trim() && $("[data-view='tool']").hidden === false) showHome();
  applyToolFilters();
});
toolSearch.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && toolSearch.value) {
    toolSearch.value = "";
    applyToolFilters();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
  event.preventDefault();
  toolSearch.focus();
});
window.renderToolishExtraCards?.();
if ($("#hero-tool-number")) $("#hero-tool-number").textContent = String($$(".tool-card").length).padStart(2, "0");
applyToolFilters();

$("#about-dialog").addEventListener("click", (event) => {
  if (event.target === $("#about-dialog")) $("#about-dialog").close();
});

function updateConnectionStatus() {
  const label = $("#connection-label");
  if (!label) return;
  const online = navigator.onLine;
  label.textContent = online
    ? (offlineCacheReady ? "OFFLINE READY" : "LOCAL PROCESSING")
    : (offlineCacheReady ? "OFFLINE READY" : "LOCAL ONLY");
}
window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);
updateConnectionStatus();
decorateLucideIcons();
if (TOOL_INFO[location.hash.slice(1)]) showTool(location.hash.slice(1));

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  const installOfflineCache = () => {
    navigator.serviceWorker.register(new URL("service-worker.js?v=19", document.baseURI), { scope: "./", updateViaCache: "none" })
      .then((registration) => registration.update().catch(() => {}))
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        offlineCacheReady = true;
        updateConnectionStatus();
      })
      .catch(() => {
      const label = $("#connection-label");
      if (label) label.textContent = "Ready · offline install unavailable here";
      });
  };
  if (document.readyState === "complete") installOfflineCache();
  else window.addEventListener("load", installOfflineCache, { once: true });
}
