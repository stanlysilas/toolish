/* Everyday tools for Toolish. All processing runs in this page. */
(() => {
  const info = {
    cleanup: { kicker: "TEXT TOOLS", title: "Clean up text", description: "Tidy whitespace, sort or deduplicate lines, change case, and see a live word count." },
    compare: { kicker: "TEXT TOOLS", title: "Compare text", description: "Find added, removed, and unchanged lines in two pieces of text." },
    markdown: { kicker: "TEXT TOOLS", title: "Markdown preview", description: "Write Markdown and preview a small, safe subset as you type." },
    json: { kicker: "DATA TOOLS", title: "Format JSON", description: "Validate JSON and make it readable or compact in one click." },
    csv: { kicker: "DATA TOOLS", title: "CSV and JSON", description: "Preview CSV files and convert CSV to or from JSON." },
    archive: { kicker: "FILE TOOLS", title: "ZIP and unzip", description: "Create a ZIP archive or unpack a ZIP file locally." },
    rename: { kicker: "FILE TOOLS", title: "Batch rename", description: "Prepare numbered filenames and download renamed copies together." },
    inspect: { kicker: "FILE TOOLS", title: "File inspector", description: "Check file size, type, modified time, and supported media details." },
    checksum: { kicker: "FILE TOOLS", title: "File checksum", description: "Calculate SHA-256, SHA-384, or SHA-512 to verify a file." },
    qr: { kicker: "QUICK UTILITIES", title: "Make a QR code", description: "Create a QR code for a link or text and save it as SVG or PNG." },
    converter: { kicker: "QUICK UTILITIES", title: "Unit and time converter", description: "Convert common measurements and Unix timestamps." },
    calculator: { kicker: "QUICK UTILITIES", title: "Percentage calculator", description: "Work out a percentage, a ratio, or the change between two values." },
    color: { kicker: "QUICK UTILITIES", title: "Color and contrast", description: "Pick colors, check their contrast ratio, and see common WCAG ratings." },
    audio: { kicker: "AUDIO TOOLS", title: "Trim audio", description: "Inspect an audio clip, select a range, and save it as WAV." },
    metadata: { kicker: "PRIVACY TOOLS", title: "Strip image metadata", description: "Re-encode an image to remove embedded EXIF and location metadata." },
    password: { kicker: "PRIVACY TOOLS", title: "Password generator", description: "Make a random password on this device with the character groups you choose." },
    codec: { kicker: "TEXT TOOLS", title: "Encode and decode text", description: "Convert text to or from URL, Base64, and HTML entity formats." },
    dates: { kicker: "QUICK UTILITIES", title: "Date calculator", description: "Find the days between dates or work out a date in the future or past." },
    uuid: { kicker: "QUICK UTILITIES", title: "UUID generator", description: "Create one or many random version 4 IDs with your browser's secure random generator." },
    palette: { kicker: "IMAGE STUDIO", title: "Image color palette", description: "Extract a small set of representative colors from an image, entirely on this device." },
    pdfstamp: { kicker: "PDF DESK", title: "Number and mark PDF pages", description: "Add page numbers, an optional text watermark, or both to a new PDF copy." },
  };
  const cards = [
    ["cleanup", "Clean up text", "Fix whitespace, line order, duplicates, and case.", "text", "file-minus-2", "TEXT · LINES", "trim sort deduplicate lowercase uppercase word count"],
    ["compare", "Compare text", "See line by line what changed between drafts.", "text", "files", "DIFF · TEXT", "diff changes added removed compare documents"],
    ["markdown", "Markdown preview", "Write and preview notes with a safe renderer.", "text", "info", "MARKDOWN · NOTES", "md readme headings lists bold preview"],
    ["json", "Format JSON", "Validate, pretty print, or minify JSON.", "data", "files", "JSON · FORMAT", "validate beautify compact minify code"],
    ["csv", "CSV and JSON", "Preview tables and convert CSV to or from JSON.", "data", "file-image", "CSV · JSON", "spreadsheet table comma separated convert"],
    ["archive", "ZIP and unzip", "Bundle files or unpack a ZIP archive.", "files", "hard-drive", "ZIP · ARCHIVE", "compress extract unpack folder files"],
    ["rename", "Batch rename", "Add a prefix, suffix, and sequence to filenames.", "files", "files", "FILES · BATCH", "number filenames rename multiple"],
    ["inspect", "File inspector", "Read basic details about local files.", "files", "info", "DETAILS · MEDIA", "properties dimensions duration type size modified"],
    ["checksum", "File checksum", "Create a SHA digest to check a download.", "files", "shield-check", "SHA · VERIFY", "hash sha256 sha384 sha512 integrity"],
    ["qr", "Make a QR code", "Save a scannable code for a link or short text.", "utilities", "scan-face", "QR · SVG", "barcode link share wifi text png"],
    ["converter", "Unit and time converter", "Convert common units and Unix timestamps.", "utilities", "arrow-up-right", "UNITS · TIME", "length weight temperature data seconds utc date"],
    ["calculator", "Percentage calculator", "Calculate percentages, ratios, and changes.", "utilities", "hard-drive", "MATH · %", "percent percentage increase decrease ratio"],
    ["color", "Color and contrast", "Pick colors and check text contrast.", "utilities", "image", "COLOR · WCAG", "hex picker foreground background ratio"],
    ["audio", "Trim audio", "Inspect a clip, set a range, and export WAV.", "audio", "rotate-cw", "AUDIO · WAV", "sound music cut crop duration waveform"],
    ["metadata", "Strip image metadata", "Remove embedded camera and location details.", "privacy", "shield-check", "EXIF · IMAGE", "privacy location gps camera remove data"],
    ["password", "Password generator", "Generate a strong random password locally.", "privacy", "shield-check", "SECURE · RANDOM", "passphrase secret key crypto"],
    ["codec", "Encode and decode text", "Convert text to URL, Base64, or HTML entity format.", "text", "code-xml", "URL · BASE64 · HTML", "encode decode escape unescape unicode web string"],
    ["dates", "Date calculator", "Count days between dates or add and subtract days.", "utilities", "rotate-cw", "DATES · DAYS", "date time days between add subtract calendar deadline"],
    ["uuid", "UUID generator", "Create secure random version 4 IDs in batches.", "utilities", "shield-check", "UUID · RANDOM", "guid identifier id token unique batch random"],
    ["palette", "Image color palette", "Pick representative colors from a local image.", "image", "image", "COLOR · IMAGE", "palette dominant colors swatches hex brand design"],
    ["pdfstamp", "Number and mark PDF pages", "Add page numbers or a simple text watermark.", "pdf", "file-image", "PDF · PAGE TOOLS", "page numbers watermark footer mark document"],
  ];
  const templates = {
    cleanup: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Text to tidy</h2><span class="step-label">INPUT</span></div><label class="field-label" for="clean-input">Paste or type text</label><textarea class="utility-textarea" id="clean-input" placeholder="Paste text here…"></textarea><div class="utility-actions"><button class="button button-light" data-clean="trim">Trim edges</button><button class="button button-light" data-clean="blank">Remove blank lines</button><button class="button button-light" data-clean="unique">Remove duplicates</button><button class="button button-light" data-clean="sort">Sort lines</button><button class="button button-light" data-clean="lower">lowercase</button><button class="button button-light" data-clean="upper">UPPERCASE</button><button class="button button-light" data-clean="title">Title Case</button></div><p class="notice" id="clean-stats" role="status"></p></section><section class="panel"><div class="panel-heading"><h2>Clean result</h2><span class="step-label">OUTPUT</span></div><textarea class="utility-textarea" id="clean-output" aria-label="Cleaned text result" placeholder="Your cleaned text appears here…"></textarea><div class="form-actions"><button class="button button-dark" id="clean-copy">Copy result</button><button class="button button-quiet" id="clean-use">Use as input</button></div></section></div>',
    compare: '<div class="panel"><div class="panel-heading"><h2>Two versions</h2><span class="step-label">COMPARE LINES</span></div><div class="compare-grid"><label><span class="field-label">Original</span><textarea class="utility-textarea" id="compare-left" placeholder="Earlier text…"></textarea></label><label><span class="field-label">Updated</span><textarea class="utility-textarea" id="compare-right" placeholder="Newer text…"></textarea></label></div><div class="form-actions"><button class="button button-dark" id="compare-run">Compare text</button></div><p class="notice" id="compare-notice" role="status">Added lines are green; removed lines are red.</p><pre class="diff-output" id="compare-result" aria-live="polite"></pre></div>',
    markdown: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Write Markdown</h2><span class="step-label">SOURCE</span></div><textarea class="utility-textarea" id="markdown-input" aria-label="Markdown source" placeholder="# A title&#10;&#10;Write **bold text**, lists, links, and code."></textarea><p class="field-hint">Supports headings, lists, quotes, links, emphasis, and code fences.</p></section><section class="panel"><div class="panel-heading"><h2>Preview</h2><span class="step-label">LOCAL RENDER</span></div><article class="markdown-preview" id="markdown-preview"></article></section></div>',
    json: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>JSON input</h2><span class="step-label">PASTE OR TYPE</span></div><textarea class="utility-textarea" id="json-input" aria-label="JSON input" spellcheck="false" placeholder=\'{"name":"Toolish","private":true}\'></textarea><label><span class="field-label">Indent width</span><select class="form-control" id="json-indent"><option value="2">2 spaces</option><option value="4">4 spaces</option></select></label><div class="form-actions"><button class="button button-dark" data-json="format">Format</button><button class="button button-light" data-json="minify">Minify</button><button class="button button-light" data-json="validate">Validate</button></div><p class="notice" id="json-notice" role="status">Your data stays in this tab.</p></section><section class="panel"><div class="panel-heading"><h2>Result</h2><span class="step-label">OUTPUT</span></div><textarea class="utility-textarea" id="json-output" aria-label="JSON result" spellcheck="false"></textarea><div class="form-actions"><button class="button button-dark" id="json-copy" disabled>Copy result</button><button class="button button-quiet" id="json-download" disabled>Download JSON</button></div></section></div>',
    csv: '<div class="panel"><div class="panel-heading"><h2>CSV or JSON input</h2><span class="step-label">DATA CONVERTER</span></div><textarea class="utility-textarea" id="csv-input" aria-label="CSV or JSON input" spellcheck="false" placeholder="name,city&#10;Ada,London&#10;Sam,Delhi"></textarea><div class="form-actions"><button class="button button-dark" data-csv="csv-json">CSV to JSON</button><button class="button button-light" data-csv="json-csv">JSON to CSV</button><button class="button button-light" data-csv="preview">Preview table</button></div><p class="notice" id="csv-notice" role="status">CSV uses the first row as column names.</p><div class="table-scroll" id="csv-table" hidden></div><label class="field-label" for="csv-output">Converted output</label><textarea class="utility-textarea compact-textarea" id="csv-output" aria-label="Converted output" spellcheck="false"></textarea><div class="form-actions"><button class="button button-dark" id="csv-copy" disabled>Copy output</button><button class="button button-quiet" id="csv-download" disabled>Download output</button></div></div>',
    archive: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Create an archive</h2><span class="step-label">ZIP</span></div><label class="dropzone" id="zip-drop"><input id="zip-files" type="file" multiple /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Choose files to bundle</strong><small>Folders are not read automatically.</small></label><div class="file-list" id="zip-list"></div><label><span class="field-label">Archive name</span><input class="form-control" id="zip-name" value="toolish-files.zip" /></label><div class="form-actions"><button class="button button-dark" id="zip-run" disabled>Create ZIP</button></div><p class="notice" id="zip-notice" role="status">Choose one or more files.</p><div class="result-box" id="zip-result" hidden></div></section><section class="panel"><div class="panel-heading"><h2>Unpack an archive</h2><span class="step-label">UNZIP</span></div><label class="dropzone" id="unzip-drop"><input id="unzip-file" type="file" accept=".zip,application/zip" /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Choose a ZIP file</strong><small>Unpacked files are offered for download.</small></label><div class="file-list" id="unzip-list"></div><p class="notice" id="unzip-notice" role="status">Encrypted archives are not supported.</p></section></div>',
    rename: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Choose files</h2><span class="step-label">SOURCE</span></div><label class="dropzone" id="rename-drop"><input id="rename-files" type="file" multiple /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Select files to rename</strong><small>Original files stay unchanged.</small></label><div class="file-list" id="rename-list"></div></section><section class="panel"><div class="panel-heading"><h2>Set a naming pattern</h2><span class="step-label">COPIES</span></div><div class="form-stack"><label><span class="field-label">Prefix</span><input class="form-control" id="rename-prefix" /></label><label><span class="field-label">Suffix</span><input class="form-control" id="rename-suffix" /></label><label><span class="field-label">Numbering starts at</span><input class="form-control" id="rename-start" type="number" min="0" value="1" /></label><p class="notice" id="rename-notice"></p><button class="button button-dark" id="rename-run" disabled>Download renamed files as ZIP</button></div></section></div>',
    inspect: '<div class="panel"><div class="panel-heading"><h2>Choose files to inspect</h2><span class="step-label">LOCAL DETAILS</span></div><label class="dropzone" id="inspect-drop"><input id="inspect-files" type="file" multiple /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Choose one or more files</strong><small>Image dimensions, audio duration, and PDF page count are checked when supported.</small></label><div class="inspect-results" id="inspect-results"><div class="empty-list">File details appear here.</div></div></div>',
    checksum: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Choose a file</h2><span class="step-label">SOURCE</span></div><label class="dropzone" id="hash-drop"><input id="hash-file" type="file" /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Choose a file to hash</strong><small>The file is read locally, never uploaded.</small></label><div class="file-chip" id="hash-chip"></div></section><section class="panel"><div class="panel-heading"><h2>Calculate checksum</h2><span class="step-label">WEB CRYPTO</span></div><label><span class="field-label">Algorithm</span><select class="form-control" id="hash-algorithm"><option>SHA-256</option><option>SHA-384</option><option>SHA-512</option></select></label><div class="form-actions"><button class="button button-dark" id="hash-run" disabled>Calculate</button><button class="button button-light" id="hash-copy" disabled>Copy</button></div><p class="notice" id="hash-notice" role="status"></p><textarea class="utility-textarea compact-textarea mono-output" id="hash-output" readonly></textarea></section></div>',
    qr: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>What should it open?</h2><span class="step-label">TEXT OR LINK</span></div><label class="field-label" for="qr-input">Content</label><textarea class="utility-textarea compact-textarea" id="qr-input" placeholder="https://example.com"></textarea><label><span class="field-label">Error correction</span><select class="form-control" id="qr-level"><option value="M">Balanced</option><option value="L">More data</option><option value="Q">More recovery</option><option value="H">Most recovery</option></select></label><div class="form-actions"><button class="button button-dark" id="qr-run">Make QR code</button></div><p class="notice" id="qr-notice" role="status">Shorter text makes a simpler code.</p></section><section class="panel"><div class="panel-heading"><h2>QR code</h2><span class="step-label">DOWNLOAD</span></div><div class="qr-preview" id="qr-preview"><span class="preview-empty">Your QR code will appear here</span></div><div class="form-actions"><button class="button button-dark" id="qr-svg" disabled>Download SVG</button><button class="button button-light" id="qr-png" disabled>Download PNG</button></div></section></div>',
    converter: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Unit converter</h2><span class="step-label">MEASUREMENTS</span></div><div class="form-stack"><label><span class="field-label">Type</span><select class="form-control" id="unit-kind"><option value="length">Length</option><option value="weight">Weight</option><option value="temperature">Temperature</option><option value="data">Data size</option></select></label><label><span class="field-label">Value</span><input class="form-control" id="unit-value" type="number" value="1" step="any" /></label><div class="field-row"><label><span class="field-label">From</span><select class="form-control" id="unit-from"></select></label><label><span class="field-label">To</span><select class="form-control" id="unit-to"></select></label></div><div class="metric-result" id="unit-result"></div></div></section><section class="panel"><div class="panel-heading"><h2>Unix timestamp</h2><span class="step-label">SECONDS OR MS</span></div><div class="form-stack"><label><span class="field-label">Timestamp</span><input class="form-control" id="timestamp-input" type="number" step="any" placeholder="Example: 1735689600" /></label><div class="metric-result" id="timestamp-result">Enter seconds or milliseconds.</div><label><span class="field-label">Or choose a date and time</span><input class="form-control" id="datetime-input" type="datetime-local" /></label><div class="metric-result" id="datetime-result">Choose a date to see its timestamps.</div></div></section></div>',
    calculator: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Percentage of a number</h2><span class="step-label">CALCULATE</span></div><div class="field-row"><label><span class="field-label">Percent</span><input class="form-control" id="percent-rate" type="number" step="any" value="15" /></label><label><span class="field-label">Number</span><input class="form-control" id="percent-base" type="number" step="any" value="200" /></label></div><div class="metric-result" id="percent-of-result"></div></section><section class="panel"><div class="panel-heading"><h2>Ratio and change</h2><span class="step-label">COMPARE VALUES</span></div><div class="field-row"><label><span class="field-label">Part / new value</span><input class="form-control" id="percent-part" type="number" step="any" value="25" /></label><label><span class="field-label">Whole / old value</span><input class="form-control" id="percent-whole" type="number" step="any" value="100" /></label></div><div class="metric-result" id="percent-ratio-result"></div><div class="metric-result" id="percent-change-result"></div></section></div>',
    color: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Choose text and background</h2><span class="step-label">CONTRAST</span></div><div class="form-stack"><label class="color-field"><span class="field-label">Text color</span><span><input id="contrast-fg" type="color" value="#ffffff" /><input class="form-control" id="contrast-fg-text" value="#ffffff" maxlength="7" /></span></label><label class="color-field"><span class="field-label">Background color</span><span><input id="contrast-bg" type="color" value="#171c24" /><input class="form-control" id="contrast-bg-text" value="#171c24" maxlength="7" /></span></label><div class="contrast-sample" id="contrast-sample"><strong>Readable text</strong><span>Small text preview</span></div><div class="metric-result" id="contrast-result"></div></div></section><section class="panel"><div class="panel-heading"><h2>WCAG guide</h2><span class="step-label">REFERENCE</span></div><div class="info-callout">AA recommends at least 4.5:1 for normal text and 3:1 for large text. AAA uses 7:1 and 4.5:1. This check uses the relative luminance formula.</div></section></div>',
    audio: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Choose an audio file</h2><span class="step-label">SOURCE</span></div><label class="dropzone" id="audio-drop"><input id="audio-file" type="file" accept="audio/*" /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Choose audio to inspect or trim</strong><small>Supported formats depend on the browser.</small></label><div class="file-chip" id="audio-chip"></div><audio class="audio-player" id="audio-player" controls hidden></audio><div class="metric-result" id="audio-info">Choose an audio file.</div></section><section class="panel"><div class="panel-heading"><h2>Select a section</h2><span class="step-label">EXPORT WAV</span></div><div class="form-stack"><div class="field-row"><label><span class="field-label">Start (seconds)</span><input class="form-control" id="audio-start" type="number" min="0" step="0.01" value="0" /></label><label><span class="field-label">End (seconds)</span><input class="form-control" id="audio-end" type="number" min="0" step="0.01" placeholder="Full length" /></label></div><button class="button button-dark" id="audio-run" disabled>Export selection as WAV</button><p class="notice" id="audio-notice" role="status">Select a clip to begin.</p><div class="result-box" id="audio-result" hidden></div><div class="info-callout">WAV is uncompressed and can be much larger than the source.</div></div></section></div>',
    metadata: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Choose an image</h2><span class="step-label">SOURCE</span></div><label class="dropzone" id="metadata-drop"><input id="metadata-file" type="file" accept="image/jpeg,image/png,image/webp" /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Choose a JPEG, PNG, or WebP image</strong><small>Re-encoding creates a clean copy.</small></label><div class="file-chip" id="metadata-chip"></div><div class="preview-wrap"><canvas id="metadata-preview" hidden></canvas><span class="preview-empty" id="metadata-empty">Image preview will appear here</span></div></section><section class="panel"><div class="panel-heading"><h2>Save a clean copy</h2><span class="step-label">STRIP METADATA</span></div><div class="form-stack"><label><span class="field-label">Output format</span><select class="form-control" id="metadata-format"><option value="image/png">PNG · transparency</option><option value="image/webp">WebP · smaller</option><option value="image/jpeg">JPEG · photos</option></select></label><label id="metadata-quality-wrap" hidden><span class="field-label">Quality</span><span class="range-row"><input id="metadata-quality" type="range" min="60" max="100" value="92" /><span class="range-value" id="metadata-quality-value">92%</span></span></label><button class="button button-dark" id="metadata-run" disabled>Remove metadata</button><p class="notice" id="metadata-notice" role="status">Choose an image to begin.</p><div class="result-box" id="metadata-result" hidden></div><div class="info-callout">Metadata is removed by decoding and re-encoding pixels. Original bytes and color profiles are not retained.</div></div></section></div>',
    password: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Choose what to include</h2><span class="step-label">RANDOM</span></div><div class="form-stack"><label><span class="field-label">Length</span><input class="form-control" id="password-length" type="number" min="8" max="128" value="20" /></label><label class="inline-field"><input id="password-lower" type="checkbox" checked /> Lowercase</label><label class="inline-field"><input id="password-upper" type="checkbox" checked /> Uppercase</label><label class="inline-field"><input id="password-numbers" type="checkbox" checked /> Numbers</label><label class="inline-field"><input id="password-symbols" type="checkbox" checked /> Symbols</label><label class="inline-field"><input id="password-avoid" type="checkbox" checked /> Skip lookalike characters</label><div class="form-actions"><button class="button button-dark" id="password-run">Generate password</button><button class="button button-light" id="password-copy" disabled>Copy</button></div><p class="notice" id="password-notice" role="status">Generated locally with cryptographic randomness.</p></div></section><section class="panel"><div class="panel-heading"><h2>Your password</h2><span class="step-label">THIS DEVICE</span></div><textarea class="utility-textarea compact-textarea mono-output" id="password-output" readonly></textarea><div class="metric-result" id="password-strength"></div><div class="info-callout">This tool does not save or send generated passwords. Store it in your password manager.</div></section></div>',
    codec: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Text to convert</h2><span class="step-label">LOCAL TEXT</span></div><label><span class="field-label">Format</span><select class="form-control" id="codec-format"><option value="url">URL component</option><option value="base64">Base64 (UTF-8)</option><option value="html">HTML entities</option></select></label><label class="field-label" for="codec-input">Input</label><textarea class="utility-textarea compact-textarea" id="codec-input" placeholder="Paste text here…"></textarea><div class="form-actions"><button class="button button-dark" id="codec-encode">Encode</button><button class="button button-light" id="codec-decode">Decode</button></div><p class="notice" id="codec-notice" role="status">Unicode text is supported.</p></section><section class="panel"><div class="panel-heading"><h2>Result</h2><span class="step-label">OUTPUT</span></div><textarea class="utility-textarea" id="codec-output" spellcheck="false" placeholder="The converted text appears here…"></textarea><div class="form-actions"><button class="button button-dark" id="codec-copy">Copy result</button></div></section></div>',
    dates: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Days between dates</h2><span class="step-label">DATE DIFFERENCE</span></div><div class="form-stack"><label><span class="field-label">Start date</span><input class="form-control" id="date-start" type="date" /></label><label><span class="field-label">End date</span><input class="form-control" id="date-end" type="date" /></label><div class="metric-result" id="date-difference">Choose both dates to see the difference.</div></div></section><section class="panel"><div class="panel-heading"><h2>Add or subtract days</h2><span class="step-label">DATE SHIFT</span></div><div class="form-stack"><label><span class="field-label">Starting date</span><input class="form-control" id="date-shift-start" type="date" /></label><label><span class="field-label">Number of days</span><input class="form-control" id="date-shift-days" type="number" step="1" value="30" /></label><div class="field-row"><button class="button button-dark" id="date-add">Add days</button><button class="button button-light" id="date-subtract">Subtract days</button></div><div class="metric-result" id="date-shift-result">Choose a date to calculate.</div></div></section></div>',
    uuid: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Set the batch size</h2><span class="step-label">UUID VERSION 4</span></div><div class="form-stack"><label><span class="field-label">How many IDs?</span><input class="form-control" id="uuid-count" type="number" min="1" max="100" value="5" /></label><label class="inline-field"><input id="uuid-uppercase" type="checkbox" /> Uppercase letters</label><div class="form-actions"><button class="button button-dark" id="uuid-run">Generate IDs</button><button class="button button-light" id="uuid-download">Download .txt</button></div><p class="notice" id="uuid-notice" role="status">Generated on this device with Web Crypto.</p></div></section><section class="panel"><div class="panel-heading"><h2>Random IDs</h2><span class="step-label">COPY OR SAVE</span></div><textarea class="utility-textarea mono-output" id="uuid-output" readonly placeholder="Your IDs appear here…"></textarea><div class="form-actions"><button class="button button-dark" id="uuid-copy">Copy all</button></div></section></div>',
    palette: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Choose an image</h2><span class="step-label">ON-DEVICE ANALYSIS</span></div><label class="dropzone" id="palette-drop"><input id="palette-file" type="file" accept="image/*" /><span class="drop-icon"><span data-lucide="image"></span></span><strong>Choose an image</strong><small>Colors are sampled from a small preview. Your file stays in this tab.</small></label><p class="notice" id="palette-notice" role="status">PNG, JPEG, WebP, and other browser-supported images work.</p></section><section class="panel"><div class="panel-heading"><h2>Palette</h2><span class="step-label">CLICK A SWATCH TO COPY</span></div><div class="palette-grid" id="palette-output"><div class="empty-list">Your image colors will appear here.</div></div></section></div>',
    pdfstamp: '<div class="workbench-grid"><section class="panel"><div class="panel-heading"><h2>Choose a PDF</h2><span class="step-label">SOURCE</span></div><label class="dropzone" id="pdfstamp-drop"><input id="pdfstamp-file" type="file" accept=".pdf,application/pdf" /><span class="drop-icon"><span data-lucide="upload"></span></span><strong>Choose a PDF to mark</strong><small>A new copy is created. Your original is not changed.</small></label><div class="file-chip" id="pdfstamp-chip"></div><label class="inline-field"><input id="pdfstamp-numbers" type="checkbox" checked /> Add page numbers</label><label><span class="field-label">Watermark text (optional)</span><input class="form-control" id="pdfstamp-watermark" maxlength="80" placeholder="DRAFT, CONFIDENTIAL…" /></label><label><span class="field-label">Watermark strength</span><span class="range-row"><input id="pdfstamp-opacity" type="range" min="5" max="30" value="12" /><span class="range-value" id="pdfstamp-opacity-value">12%</span></span></label><button class="button button-dark" id="pdfstamp-run" disabled>Create marked copy</button><p class="notice" id="pdfstamp-notice" role="status">Choose a PDF. Pages are numbered at the bottom center.</p><div class="result-box" id="pdfstamp-result" hidden></div></section><section class="panel"><div class="panel-heading"><h2>What gets added</h2><span class="step-label">SIMPLE FOOTER</span></div><div class="info-callout">Page numbers use the format “page / total”. Watermarks are centered in light gray. The output is a standard PDF copy that you can keep or discard.</div></section></div>',
  };

  window.TOOLISH_EXTRA_INFO = info;
  window.TOOLISH_EXTRA_TEMPLATES = templates;
  window.renderToolishExtraCards = function () {
    const grid = document.querySelector("#tool-grid");
    if (!grid) return;
    cards.forEach(([id, titleText, descriptionText, category, iconName, tagText, keywords], index) => {
      const button = document.createElement("button");
      button.type = "button"; button.className = "tool-card extra-card";
      button.dataset.openTool = id; button.dataset.index = String(index + 8).padStart(2, "0"); button.dataset.category = category; button.dataset.search = keywords;
      const top = document.createElement("span"); top.className = "tool-card-top";
      const icon = document.createElement("span"); icon.className = "tool-card-icon icon-extra";
      const mark = document.createElement("span"); mark.dataset.lucide = iconName; icon.append(mark);
      const arrow = document.createElement("span"); arrow.className = "card-arrow"; arrow.dataset.lucide = "arrow-up-right";
      top.append(icon, arrow);
      const title = document.createElement("strong"); title.textContent = titleText;
      const description = document.createElement("small"); description.textContent = descriptionText;
      const tags = document.createElement("span"); tags.className = "tool-tags";
      tagText.split(" · ").forEach((label) => { const tag = document.createElement("i"); tag.textContent = label; tags.append(tag); });
      button.append(top, title, description, tags); grid.append(button);
    });
    if (typeof decorateLucideIcons === "function") decorateLucideIcons(grid);
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const cleanFilename = (name) => name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-").trim() || "file";
  const baseName = (name) => name.replace(/\.[^.]+$/, "");
  const extension = (name) => (name.match(/(\.[^.]+)$/) || ["", ""])[1];
  const bytesLabel = (size) => size < 1024 ? size + " B" : size < 1048576 ? (size / 1024).toFixed(1) + " KB" : (size / 1048576).toFixed(2) + " MB";
  const notice = (node, message, tone) => { if (node) { node.textContent = message; node.className = "notice" + (tone ? " " + tone : ""); } };
  const saveBlob = (blob, filename) => { const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1500); };
  const copyText = async (text) => { try { await navigator.clipboard.writeText(text); if (typeof toast === "function") toast("Copied to clipboard."); return true; } catch { return false; } };
  const makeResult = (box, blob, filename, detail) => {
    if (typeof releaseBlobLinks === "function") releaseBlobLinks(box);
    box.replaceChildren(); box.hidden = false;
    const title = document.createElement("p"); title.className = "result-title"; title.textContent = "Ready to download";
    const meta = document.createElement("p"); meta.className = "result-detail"; meta.textContent = filename + " · " + (detail || bytesLabel(blob.size));
    const link = document.createElement("a"); link.className = "result-link"; link.href = URL.createObjectURL(blob); link.download = filename; link.textContent = "Download file";
    box.append(title, meta, link);
  };

  function initCleanup() {
    const input = $("#clean-input"), output = $("#clean-output"), stats = $("#clean-stats"), copy = $("#clean-copy");
    copy.disabled = !output.value;
    const update = () => {
      const value = input.value;
      const words = value.trim() ? value.trim().split(/\s+/u).length : 0;
      stats.textContent = words + " words · " + value.length + " characters · " + (value ? value.split(/\r\n|\r|\n/).length : 0) + " lines";
    };
    input.addEventListener("input", () => { output.value = ""; copy.disabled = true; update(); });
    $$("[data-clean]").forEach((button) => button.addEventListener("click", () => {
      let lines = input.value.split(/\r\n|\r|\n/);
      const action = button.dataset.clean;
      if (action === "trim") lines = lines.map((line) => line.trim());
      if (action === "blank") lines = lines.filter((line) => line.trim());
      if (action === "unique") {
        const seen = new Set();
        lines = lines.filter((line) => { const key = line.trim(); if (seen.has(key)) return false; seen.add(key); return true; });
      }
      if (action === "sort") lines = lines.slice().sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
      let text = lines.join("\n");
      if (action === "lower") text = input.value.toLocaleLowerCase();
      if (action === "upper") text = input.value.toLocaleUpperCase();
      if (action === "title") text = input.value.toLocaleLowerCase().replace(/(^|[\s([{])\p{L}/gu, (match) => match.toLocaleUpperCase());
      output.value = text;
      copy.disabled = !output.value;
      update();
    }));
    output.addEventListener("input", () => { copy.disabled = !output.value; });
    copy.addEventListener("click", async () => { if (!await copyText(output.value)) { output.focus(); output.select(); notice(stats, "Select the result and copy it with your keyboard."); } });
    $("#clean-use").addEventListener("click", () => { input.value = output.value; update(); input.focus(); });
    update();
  }

  function initCompare() {
    const left = $("#compare-left"), right = $("#compare-right"), result = $("#compare-result"), status = $("#compare-notice");
    $("#compare-run").addEventListener("click", () => {
      const a = left.value.split(/\r\n|\r|\n/), b = right.value.split(/\r\n|\r|\n/);
      if ((a.length + 1) * (b.length + 1) > 2500000) return notice(status, "That text is too large for this comparison. Split it into smaller sections.", "error");
      const width = b.length + 1, table = new Uint32Array((a.length + 1) * width);
      for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
        table[i * width + j] = a[i] === b[j] ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
      }
      const fragment = document.createDocumentFragment();
      let i = 0, j = 0, added = 0, removed = 0;
      while (i < a.length || j < b.length) {
        const line = document.createElement("span");
        if (i < a.length && j < b.length && a[i] === b[j]) { line.className = "diff-same"; line.textContent = "  " + a[i] + "\n"; i++; j++; }
        else if (j < b.length && (i === a.length || table[i * width + j + 1] >= table[(i + 1) * width + j])) { line.className = "diff-added"; line.textContent = "+ " + b[j] + "\n"; added++; j++; }
        else { line.className = "diff-removed"; line.textContent = "− " + a[i] + "\n"; removed++; i++; }
        fragment.append(line);
      }
      result.replaceChildren(fragment);
      notice(status, added + " added · " + removed + " removed · unchanged lines kept in place.", "success");
    });
    [left, right].forEach((input) => input.addEventListener("input", () => { result.replaceChildren(); notice(status, "Text changed. Run the comparison again."); }));
  }

  const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  function inlineMarkdown(text) {
    let safe = escapeHtml(text);
    safe = safe.replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>");
    safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/__([^_]+)__/g, "<strong>$1</strong>");
    safe = safe.replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/_([^_]+)_/g, "<em>$1</em>");
    return safe.replace(/\[([^\]]+)\]\((https?:\/\/[^ )]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  }
  function renderMarkdown(text) {
    const rows = text.replace(/\r\n?/g, "\n").split("\n"), html = [];
    let code = false, codeRows = [], list = "";
    const closeList = () => { if (list) { html.push("</" + list + ">"); list = ""; } };
    for (const row of rows) {
      if (/^\s*\x60{3}/.test(row)) {
        closeList();
        if (code) { html.push("<pre><code>" + escapeHtml(codeRows.join("\n")) + "</code></pre>"); codeRows = []; code = false; } else code = true;
        continue;
      }
      if (code) { codeRows.push(row); continue; }
      if (!row.trim()) { closeList(); continue; }
      const heading = row.match(/^(#{1,6})\s+(.+)$/);
      if (heading) { closeList(); const level = heading[1].length; html.push("<h" + level + ">" + inlineMarkdown(heading[2]) + "</h" + level + ">"); continue; }
      const quote = row.match(/^\s*>\s?(.*)$/);
      if (quote) { closeList(); html.push("<blockquote>" + inlineMarkdown(quote[1]) + "</blockquote>"); continue; }
      const bullet = row.match(/^\s*[-*+]\s+(.+)$/), numbered = row.match(/^\s*\d+[.)]\s+(.+)$/);
      if (bullet || numbered) {
        const kind = bullet ? "ul" : "ol";
        if (list !== kind) { closeList(); list = kind; html.push("<" + kind + ">"); }
        html.push("<li>" + inlineMarkdown((bullet || numbered)[1]) + "</li>");
        continue;
      }
      closeList(); html.push("<p>" + inlineMarkdown(row) + "</p>");
    }
    if (code) html.push("<pre><code>" + escapeHtml(codeRows.join("\n")) + "</code></pre>");
    closeList();
    return html.join("");
  }
  function initMarkdown() {
    const input = $("#markdown-input"), preview = $("#markdown-preview");
    input.addEventListener("input", () => { preview.innerHTML = renderMarkdown(input.value); });
    preview.innerHTML = renderMarkdown(input.value);
  }

  function initJson() {
    const input = $("#json-input"), output = $("#json-output"), status = $("#json-notice"), copy = $("#json-copy"), download = $("#json-download");
    copy.disabled = download.disabled = !output.value;
    $$("[data-json]").forEach((button) => button.addEventListener("click", () => {
      try {
        const value = JSON.parse(input.value);
        if (button.dataset.json === "validate") {
          output.value = input.value;
          copy.disabled = download.disabled = false;
          notice(status, "Valid JSON · " + output.value.length + " characters.", "success");
          return;
        }
        output.value = button.dataset.json === "minify" ? JSON.stringify(value) : JSON.stringify(value, null, Number($("#json-indent").value));
        copy.disabled = download.disabled = !output.value;
        notice(status, "Valid JSON · " + output.value.length + " characters.", "success");
      } catch (error) { output.value = ""; copy.disabled = download.disabled = true; notice(status, "Could not parse JSON: " + error.message, "error"); }
    }));
    input.addEventListener("input", () => { output.value = ""; copy.disabled = download.disabled = true; notice(status, "Input changed. Validate or format it again."); });
    output.addEventListener("input", () => { copy.disabled = download.disabled = !output.value; });
    $("#json-copy").addEventListener("click", async () => { if (!await copyText(output.value)) { output.focus(); output.select(); notice(status, "Select the result and copy it with your keyboard."); } });
    $("#json-download").addEventListener("click", () => output.value ? saveBlob(new Blob([output.value], { type: "application/json;charset=utf-8" }), "formatted.json") : notice(status, "Format valid JSON first.", "error"));
  }

  function parseCsv(text) {
    text = text.replace(/^\uFEFF/, "");
    const rows = []; let row = [], field = "", state = "start";
    const pushField = () => { row.push(field); field = ""; state = "start"; };
    const pushRow = () => { rows.push(row); row = []; };
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (state === "quoted") {
        if (char === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (char === '"') state = "after-quote";
        else field += char;
        continue;
      }
      if (state === "after-quote") {
        if (char === ",") pushField();
        else if (char === "\n" || char === "\r") {
          if (char === "\r" && text[i + 1] === "\n") i++;
          pushField(); pushRow();
        } else if (char === " " || char === "\t") {
          // Ignore whitespace between a closing quote and the next delimiter.
        } else throw new Error("Unexpected text after a quoted CSV field.");
        continue;
      }
      if (char === '"') {
        if (state !== "start") throw new Error("A quote inside a CSV field must be inside quotes and doubled.");
        state = "quoted";
      } else if (char === ",") pushField();
      else if (char === "\n" || char === "\r") {
        if (char === "\r" && text[i + 1] === "\n") i++;
        pushField(); pushRow();
      } else { field += char; state = "unquoted"; }
    }
    if (state === "quoted") throw new Error("A quoted CSV field was not closed.");
    if (state !== "start" || field.length || row.length) { pushField(); pushRow(); }
    return rows;
  }
  function csvObjects(text) {
    const rows = parseCsv(text);
    if (!rows.length) return { headers: [], objects: [] };
    const used = new Set();
    let renamedHeaders = false;
    const headers = rows[0].map((value, index) => {
      const base = value.trim() || "column_" + (index + 1);
      let key = base, suffix = 2;
      while (used.has(key)) key = `${base}_${suffix++}`;
      if (key !== base) renamedHeaders = true;
      if (base !== value.trim()) renamedHeaders = true;
      used.add(key);
      return key;
    });
    const columnCount = rows.reduce((maximum, current) => Math.max(maximum, current.length), headers.length);
    while (headers.length < columnCount) {
      const base = "column_" + (headers.length + 1);
      let key = base, suffix = 2;
      while (used.has(key)) key = `${base}_${suffix++}`;
      used.add(key); headers.push(key); renamedHeaders = true;
    }
    const objects = rows.slice(1).filter((row) => row.some((value) => value !== "")).map((row) => {
      const obj = Object.create(null); headers.forEach((key, index) => { obj[key] = row[index] ?? ""; }); return obj;
    });
    return { headers, objects, renamedHeaders };
  }
  const csvCell = (value) => {
    const text = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
    return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  };
  function renderCsvTable(rows, container) {
    container.replaceChildren();
    if (!rows.length) { container.hidden = true; return; }
    const table = document.createElement("table"); table.className = "utility-table";
    const thead = document.createElement("thead"), head = document.createElement("tr");
    rows[0].forEach((text) => { const cell = document.createElement("th"); cell.textContent = text; head.append(cell); });
    thead.append(head);
    const body = document.createElement("tbody");
    rows.slice(1, 51).forEach((row) => { const tr = document.createElement("tr"); rows[0].forEach((_, index) => { const cell = document.createElement("td"); cell.textContent = row[index] || ""; tr.append(cell); }); body.append(tr); });
    table.append(thead, body); container.append(table); container.hidden = false;
  }
  function initCsv() {
    const input = $("#csv-input"), output = $("#csv-output"), status = $("#csv-notice"), table = $("#csv-table"), copy = $("#csv-copy"), download = $("#csv-download");
    copy.disabled = download.disabled = !output.value;
    let outputType = "";
    $$("[data-csv]").forEach((button) => button.addEventListener("click", () => {
      try {
        const action = button.dataset.csv;
        if (action === "preview") {
          const rows = parseCsv(input.value); renderCsvTable(rows, table); notice(status, rows.length + " rows · showing up to 50.", "success"); return;
        }
        if (action === "csv-json") {
          const parsed = csvObjects(input.value);
          output.value = JSON.stringify(parsed.objects, null, 2);
          outputType = "json";
          copy.disabled = download.disabled = !output.value;
          if (parsed.headers.length) renderCsvTable([parsed.headers, ...parsed.objects.map((obj) => parsed.headers.map((key) => obj[key] ?? ""))], table);
          else renderCsvTable([], table);
          notice(status, parsed.objects.length + " data rows converted to JSON." + (parsed.renamedHeaders ? " Duplicate or blank column names were made unique." : ""), "success"); return;
        }
        const values = JSON.parse(input.value);
        if (!Array.isArray(values) || values.some((row) => !row || typeof row !== "object" || Array.isArray(row))) throw new Error("JSON to CSV expects an array of objects.");
        const headers = []; values.forEach((row) => Object.keys(row).forEach((key) => { if (!headers.includes(key)) headers.push(key); }));
        output.value = headers.length ? [headers.map(csvCell).join(","), ...values.map((row) => headers.map((key) => csvCell(row[key])).join(","))].join("\n") : "";
        outputType = "csv";
        copy.disabled = download.disabled = !output.value;
        const rows = output.value ? parseCsv(output.value) : [];
        renderCsvTable(rows, table); notice(status, values.length + " data rows converted to CSV.", "success");
      } catch (error) { output.value = ""; outputType = ""; copy.disabled = download.disabled = true; renderCsvTable([], table); notice(status, error.message || "Could not read this data.", "error"); }
    }));
    input.addEventListener("input", () => { output.value = ""; outputType = ""; copy.disabled = download.disabled = true; renderCsvTable([], table); notice(status, "Input changed. Convert or preview it again."); });
    output.addEventListener("input", () => { copy.disabled = download.disabled = !output.value; });
    $("#csv-copy").addEventListener("click", async () => { if (!await copyText(output.value)) { output.focus(); output.select(); notice(status, "Select the output and copy it with your keyboard."); } });
    $("#csv-download").addEventListener("click", () => {
      if (!output.value) return notice(status, "Convert some data first.", "error");
      const json = outputType === "json";
      saveBlob(new Blob([output.value], { type: json ? "application/json;charset=utf-8" : "text/csv;charset=utf-8" }), json ? "converted.json" : "converted.csv");
    });
  }

  function initArchive() {
    const zipList = $("#zip-list"), zipRun = $("#zip-run"), zipStatus = $("#zip-notice");
    let files = [];
    const listFiles = () => {
      zipList.replaceChildren();
      if (!files.length) { const empty = document.createElement("div"); empty.className = "empty-list"; empty.textContent = "Choose files to see the archive list."; zipList.append(empty); }
      files.forEach((file) => { const row = document.createElement("div"); row.className = "file-row"; const name = document.createElement("span"); name.className = "file-row-name"; name.textContent = file.name; const size = document.createElement("span"); size.className = "file-row-meta"; size.textContent = bytesLabel(file.size); row.append(name, size); zipList.append(row); });
      zipRun.disabled = !files.length;
    };
    if (typeof wireDropzone === "function") wireDropzone($("#zip-files"), $("#zip-drop"), (incoming) => { files = incoming; releaseBlobLinks($("#zip-result")); $("#zip-result").hidden = true; listFiles(); });
    zipRun.addEventListener("click", async () => {
      if (!window.fflate?.zipSync || !files.length) return;
      zipRun.disabled = true; notice(zipStatus, "Building ZIP on this device…");
      try {
        if (files.reduce((sum, file) => sum + file.size, 0) > 250 * 1048576) throw new Error("These files exceed the 250 MB browser memory limit.");
        const entries = {};
        for (const file of files) {
          let name = cleanFilename(file.name), suffix = 2;
          while (Object.hasOwn(entries, name)) name = baseName(file.name) + " (" + suffix++ + ")" + extension(file.name);
          entries[name] = new Uint8Array(await file.arrayBuffer());
        }
        const blob = new Blob([window.fflate.zipSync(entries, { level: 6 })], { type: "application/zip" });
        let filename = cleanFilename($("#zip-name").value || "toolish-files.zip");
        if (!/\.zip$/i.test(filename)) filename += ".zip";
        makeResult($("#zip-result"), blob, filename, files.length + " files · " + bytesLabel(blob.size));
        notice(zipStatus, "ZIP ready. The source files were left unchanged.", "success");
      } catch (error) { notice(zipStatus, error.message || "Could not create this ZIP.", "error"); }
      finally { zipRun.disabled = !files.length; }
    });
    const unzipList = $("#unzip-list"), unzipStatus = $("#unzip-notice");
    if (typeof wireDropzone === "function") wireDropzone($("#unzip-file"), $("#unzip-drop"), async (incoming) => {
      const file = incoming[0]; if (!file) return;
      releaseBlobLinks(unzipList);
      unzipList.replaceChildren();
      notice(unzipStatus, "Reading the archive on this device…");
      try {
        if (!window.fflate?.unzipSync) throw new Error("The local ZIP helper did not load.");
        if (file.size > 250 * 1048576) throw new Error("This archive exceeds the 250 MB browser memory limit.");
        let expanded = 0, skippedForLimit = 0;
        const entries = window.fflate.unzipSync(new Uint8Array(await file.arrayBuffer()), {
          filter: ({ originalSize = 0 }) => {
            if (originalSize < 0 || originalSize > 250 * 1048576 || expanded + originalSize > 250 * 1048576) { skippedForLimit++; return false; }
            expanded += originalSize;
            return true;
          },
        });
        const safe = Object.entries(entries).filter(([name]) => !name.endsWith("/") && !name.split(/[\\/]/).includes(".."));
        if (!safe.length) { const empty = document.createElement("div"); empty.className = "empty-list"; empty.textContent = "This ZIP contains no downloadable files."; unzipList.append(empty); }
        for (const [path, bytes] of safe) {
          const filename = cleanFilename(path.split(/[\\/]/).pop() || "file");
          const row = document.createElement("div"); row.className = "file-row";
          const name = document.createElement("span"); name.className = "file-row-name"; name.textContent = path;
          const size = document.createElement("span"); size.className = "file-row-meta"; size.textContent = bytesLabel(bytes.length);
          const link = document.createElement("a"); link.className = "inline-download"; link.textContent = "Download"; link.download = filename; link.href = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
          row.append(name, size, link); unzipList.append(row);
        }
        notice(unzipStatus, safe.length + " files found" + (skippedForLimit ? " · " + skippedForLimit + " skipped to stay under 250 MB" : "") + ". Choose Download beside a file.", skippedForLimit ? "" : "success");
      } catch (error) { unzipList.replaceChildren(); notice(unzipStatus, error.message || "Could not open this ZIP. It may be damaged or encrypted.", "error"); }
    });
  }

  function initRename() {
    let files = [];
    const list = $("#rename-list"), run = $("#rename-run"), status = $("#rename-notice");
    const render = () => {
      list.replaceChildren();
      if (!files.length) { const empty = document.createElement("div"); empty.className = "empty-list"; empty.textContent = "Choose files to preview the new names."; list.append(empty); }
      const start = Math.max(0, Number($("#rename-start").value) || 0);
      files.forEach((file, index) => {
        const name = cleanFilename($("#rename-prefix").value + String(start + index).padStart(2, "0") + $("#rename-suffix").value + extension(file.name));
        const row = document.createElement("div"); row.className = "file-row";
        const label = document.createElement("span"); label.className = "file-row-name"; label.textContent = file.name + " → " + name;
        const size = document.createElement("span"); size.className = "file-row-meta"; size.textContent = bytesLabel(file.size);
        row.append(label, size); list.append(row);
      });
      run.disabled = !files.length;
      notice(status, files.length ? files.length + " new names ready. Originals stay unchanged." : "Choose files to begin.");
    };
    if (typeof wireDropzone === "function") wireDropzone($("#rename-files"), $("#rename-drop"), (incoming) => { files = incoming; render(); });
    ["#rename-prefix", "#rename-suffix", "#rename-start"].forEach((selector) => $(selector).addEventListener("input", render));
    run.addEventListener("click", async () => {
      if (!window.fflate?.zipSync || !files.length) return;
      run.disabled = true;
      try {
        const start = Math.max(0, Number($("#rename-start").value) || 0), entries = {};
        if (files.reduce((sum, file) => sum + file.size, 0) > 250 * 1048576) throw new Error("These files exceed the 250 MB browser memory limit.");
        for (const [index, file] of files.entries()) {
          let name = cleanFilename($("#rename-prefix").value + String(start + index).padStart(2, "0") + $("#rename-suffix").value + extension(file.name));
          let suffix = 2;
          while (Object.hasOwn(entries, name)) name = cleanFilename(baseName(file.name) + " (" + suffix++ + ")" + extension(file.name));
          entries[name] = new Uint8Array(await file.arrayBuffer());
        }
        saveBlob(new Blob([window.fflate.zipSync(entries, { level: 6 })], { type: "application/zip" }), "renamed-files.zip");
        notice(status, "Downloaded a ZIP containing " + files.length + " renamed copies.", "success");
      } catch (error) { notice(status, error.message || "Could not build the renamed file bundle.", "error"); }
      finally { run.disabled = !files.length; }
    });
    render();
  }

  function initInspect() {
    const output = $("#inspect-results");
    if (typeof wireDropzone !== "function") return;
    wireDropzone($("#inspect-files"), $("#inspect-drop"), async (files) => {
      output.replaceChildren();
      for (const file of files) {
        const card = document.createElement("section"); card.className = "inspect-card";
        const heading = document.createElement("div"); heading.className = "inspect-card-heading";
        const name = document.createElement("strong"); name.textContent = file.name;
        const size = document.createElement("span"); size.textContent = bytesLabel(file.size);
        heading.append(name, size); card.append(heading);
        const details = document.createElement("dl"); details.className = "inspect-grid";
        const add = (label, value) => { const item = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = label; dd.textContent = value; item.append(dt, dd); details.append(item); };
        add("Type", file.type || "Unknown");
        add("Last changed", file.lastModified ? new Date(file.lastModified).toLocaleString() : "Not provided");
        add("Extension", extension(file.name).replace(".", "").toUpperCase() || "None");
        if (file.type.startsWith("image/")) {
          try { const bitmap = await createImageBitmap(file); add("Dimensions", bitmap.width + " × " + bitmap.height + " px"); bitmap.close(); } catch { add("Dimensions", "Could not read"); }
        } else if (file.type.startsWith("audio/")) {
          const url = URL.createObjectURL(file), audio = document.createElement("audio"); audio.preload = "metadata"; audio.src = url;
          await new Promise((resolve) => {
            let settled = false, timeout;
            const done = () => { if (settled) return; settled = true; clearTimeout(timeout); add("Duration", Number.isFinite(audio.duration) ? audio.duration.toFixed(2) + " seconds" : "Could not read"); URL.revokeObjectURL(url); resolve(); };
            audio.addEventListener("loadedmetadata", done, { once: true }); audio.addEventListener("error", done, { once: true });
            timeout = setTimeout(done, 5000);
          });
        } else if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
          try { const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer()); add("Pages", String(doc.getPageCount())); } catch { add("Pages", "Could not read"); }
        }
        card.append(details); output.append(card);
      }
    });
  }

  async function digestFile(file, algorithm) {
    if (file.size > 250 * 1048576) throw new Error("This file exceeds the 250 MB browser memory limit.");
    return Array.from(new Uint8Array(await crypto.subtle.digest(algorithm, await file.arrayBuffer())), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  function initChecksum() {
    let file = null;
    const run = $("#hash-run"), output = $("#hash-output"), status = $("#hash-notice"), copy = $("#hash-copy");
    if (typeof wireDropzone === "function") wireDropzone($("#hash-file"), $("#hash-drop"), (incoming) => {
      file = incoming[0] || null;
      $("#hash-chip").textContent = file ? file.name + " · " + bytesLabel(file.size) : "";
      run.disabled = !file; output.value = ""; copy.disabled = true;
      notice(status, file ? "Ready to calculate a file digest." : "Select a file to begin.");
    });
    run.addEventListener("click", async () => {
      if (!file) return;
      run.disabled = true; notice(status, "Calculating locally…");
      try {
        output.value = await digestFile(file, $("#hash-algorithm").value);
        copy.disabled = false; notice(status, $("#hash-algorithm").value + " · " + output.value.length * 4 + " bits · " + file.name, "success");
      } catch (error) { notice(status, error.message || "Web Crypto could not read this file.", "error"); }
      finally { run.disabled = !file; }
    });
    $("#hash-algorithm").addEventListener("change", () => { output.value = ""; copy.disabled = true; });
    copy.addEventListener("click", async () => { if (!await copyText(output.value)) { output.focus(); output.select(); notice(status, "Select the checksum and copy it with your keyboard."); } });
  }

  function initQr() {
    const input = $("#qr-input"), preview = $("#qr-preview"), status = $("#qr-notice");
    const svgButton = $("#qr-svg"), pngButton = $("#qr-png");
    let svg = "";
    const clearCode = () => {
      svg = "";
      preview.replaceChildren();
      const empty = document.createElement("span"); empty.className = "preview-empty"; empty.textContent = "Your QR code will appear here";
      preview.append(empty); svgButton.disabled = true; pngButton.disabled = true;
    };
    input.addEventListener("input", () => { clearCode(); notice(status, "Content changed. Make a new QR code to refresh the preview."); });
    $("#qr-level").addEventListener("change", () => { clearCode(); notice(status, "Error correction changed. Make a new QR code to apply it."); });
    $("#qr-run").addEventListener("click", () => {
      const text = input.value.trim();
      if (!text) { clearCode(); return notice(status, "Enter a link or text first.", "error"); }
      try {
        const qr = window.qrcode(0, $("#qr-level").value); qr.addData(text); qr.make();
        svg = qr.createSvgTag(7, 4, "QR code", "Toolish QR code");
        preview.innerHTML = svg;
        svgButton.disabled = false; pngButton.disabled = false;
        notice(status, "QR code ready · " + qr.getModuleCount() + " × " + qr.getModuleCount() + " modules.", "success");
      } catch (error) {
        clearCode();
        notice(status, error.message || "That content is too long for a QR code.", "error");
      }
    });
    svgButton.addEventListener("click", () => { if (svg) saveBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), "toolish-qr.svg"); });
    pngButton.addEventListener("click", async () => {
      if (!svg) return;
      const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
      try {
        const image = new Image();
        await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; image.src = url; });
        const canvas = document.createElement("canvas"); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        canvas.getContext("2d").drawImage(image, 0, 0);
        const blob = await new Promise((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Could not create PNG.")), "image/png"));
        saveBlob(blob, "toolish-qr.png");
      } catch (error) { notice(status, error.message || "Could not render PNG. Download the SVG instead.", "error"); }
      finally { URL.revokeObjectURL(url); }
    });
  }

  const units = {
    length: [["m", 1], ["km", 1000], ["cm", 0.01], ["mm", 0.001], ["mi", 1609.344], ["ft", 0.3048], ["in", 0.0254]],
    weight: [["kg", 1], ["g", 0.001], ["mg", 0.000001], ["lb", 0.45359237], ["oz", 0.028349523125]],
    data: [["B", 1], ["KB", 1000], ["MB", 1000000], ["GB", 1000000000], ["KiB", 1024], ["MiB", 1048576], ["GiB", 1073741824]],
    temperature: [["°C", 0], ["°F", 0], ["K", 0]],
  };
  function initConverter() {
    const kind = $("#unit-kind"), from = $("#unit-from"), to = $("#unit-to"), amount = $("#unit-value"), output = $("#unit-result");
    function convert() {
      const value = Number(amount.value), list = units[kind.value], a = Number(from.value), b = Number(to.value);
      if (!Number.isFinite(value)) { output.textContent = "Enter a valid number."; return; }
      let result;
      if (kind.value === "temperature") {
        const c = a === 0 ? value : a === 1 ? (value - 32) * 5 / 9 : value - 273.15;
        result = b === 0 ? c : b === 1 ? c * 9 / 5 + 32 : c + 273.15;
      } else result = value * list[a][1] / list[b][1];
      output.textContent = value.toLocaleString(undefined, { maximumFractionDigits: 8 }) + " " + list[a][0] + " = " + result.toLocaleString(undefined, { maximumFractionDigits: 8 }) + " " + list[b][0];
    }
    const updateUnits = () => {
      from.replaceChildren(); to.replaceChildren();
      units[kind.value].forEach(([label], index) => {
        const first = document.createElement("option"); first.value = String(index); first.textContent = label; from.append(first);
        const second = document.createElement("option"); second.value = String(index); second.textContent = label; to.append(second);
      });
      if (to.options.length > 1) to.selectedIndex = 1;
      convert();
    };
    kind.addEventListener("change", updateUnits); [from, to, amount].forEach((node) => node.addEventListener("input", convert)); updateUnits();
    $("#timestamp-input").addEventListener("input", () => {
      const raw = Number($("#timestamp-input").value), target = $("#timestamp-result");
      if (!$("#timestamp-input").value || !Number.isFinite(raw)) { target.textContent = "Enter seconds or milliseconds."; return; }
      const milliseconds = Math.abs(raw) >= 1e11 ? raw : raw * 1000, date = new Date(milliseconds);
      target.textContent = Number.isNaN(date.valueOf()) ? "That timestamp is outside the supported range." : date.toLocaleString() + " · " + date.toISOString() + " · interpreted as " + (milliseconds === raw ? "milliseconds" : "seconds");
    });
    $("#datetime-input").addEventListener("input", () => {
      const raw = $("#datetime-input").value, date = new Date(raw), target = $("#datetime-result");
      target.textContent = raw && !Number.isNaN(date.valueOf()) ? Math.floor(date.valueOf() / 1000) + " seconds · " + date.valueOf() + " milliseconds · " + date.toISOString() : "Choose a date to see its timestamps.";
    });
  }

  function initCalculator() {
    const update = () => {
      const rate = Number($("#percent-rate").value), base = Number($("#percent-base").value);
      const part = Number($("#percent-part").value), whole = Number($("#percent-whole").value);
      $("#percent-of-result").textContent = rate + "% of " + base.toLocaleString() + " = " + (rate * base / 100).toLocaleString(undefined, { maximumFractionDigits: 8 });
      $("#percent-ratio-result").textContent = whole ? part.toLocaleString() + " is " + (part / whole * 100).toLocaleString(undefined, { maximumFractionDigits: 6 }) + "% of " + whole.toLocaleString() : "Ratio needs a non-zero whole value.";
      $("#percent-change-result").textContent = whole ? "Change from " + whole.toLocaleString() + " to " + part.toLocaleString() + ": " + ((part - whole) / Math.abs(whole) * 100).toLocaleString(undefined, { maximumFractionDigits: 6 }) + "%" : "Change needs a non-zero old value.";
    };
    ["#percent-rate", "#percent-base", "#percent-part", "#percent-whole"].forEach((selector) => $(selector).addEventListener("input", update)); update();
  }

  const hexToRgb = (hex) => /^[0-9a-f]{6}$/i.test(hex.replace(/^#/, "")) ? [0, 2, 4].map((at) => parseInt(hex.replace(/^#/, "").slice(at, at + 2), 16)) : null;
  const luminance = (rgb) => {
    const values = rgb.map((value) => { const part = value / 255; return part <= 0.04045 ? part / 12.92 : Math.pow((part + 0.055) / 1.055, 2.4); });
    return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
  };
  function initColor() {
    const fields = [{ picker: $("#contrast-fg"), text: $("#contrast-fg-text") }, { picker: $("#contrast-bg"), text: $("#contrast-bg-text") }];
    const sample = $("#contrast-sample"), result = $("#contrast-result");
    const update = () => {
      const fg = hexToRgb(fields[0].text.value), bg = hexToRgb(fields[1].text.value);
      if (!fg || !bg) { result.textContent = "Enter a valid six digit hex color."; return; }
      fields.forEach((field) => { field.picker.value = field.text.value.startsWith("#") ? field.text.value : "#" + field.text.value; });
      sample.style.color = "#" + fields[0].text.value.replace(/^#/, ""); sample.style.backgroundColor = "#" + fields[1].text.value.replace(/^#/, "");
      const a = luminance(fg), b = luminance(bg), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      result.textContent = ratio.toFixed(2) + ":1 · AA normal " + (ratio >= 4.5 ? "pass" : "fail") + " · AA large " + (ratio >= 3 ? "pass" : "fail") + " · AAA normal " + (ratio >= 7 ? "pass" : "fail") + " · AAA large " + (ratio >= 4.5 ? "pass" : "fail");
    };
    fields.forEach((field) => {
      field.picker.addEventListener("input", () => { field.text.value = field.picker.value; update(); });
      field.text.addEventListener("input", update);
      field.text.addEventListener("blur", () => { const value = field.text.value.trim(); if (/^#?[0-9a-f]{6}$/i.test(value)) field.text.value = value.startsWith("#") ? value : "#" + value; update(); });
    }); update();
  }

  function makeWav(buffer, start, end) {
    const channels = buffer.numberOfChannels, sampleRate = buffer.sampleRate;
    const first = Math.max(0, Math.floor(start * sampleRate)), last = Math.min(buffer.length, Math.floor(end * sampleRate));
    const frames = last - first;
    if (frames <= 0) throw new Error("The end must be after the start.");
    const size = 44 + frames * channels * 2;
    if (size > 0xffffffff) throw new Error("That WAV would exceed the supported 4 GB size.");
    const output = new ArrayBuffer(size), view = new DataView(output);
    const write = (offset, text) => { for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i)); };
    write(0, "RIFF"); view.setUint32(4, size - 8, true); write(8, "WAVE"); write(12, "fmt ");
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, channels, true);
    view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * channels * 2, true); view.setUint16(32, channels * 2, true); view.setUint16(34, 16, true);
    write(36, "data"); view.setUint32(40, frames * channels * 2, true);
    const channelData = Array.from({ length: channels }, (_, channel) => buffer.getChannelData(channel));
    let offset = 44;
    for (let frame = first; frame < last; frame++) for (let channel = 0; channel < channels; channel++) {
      const sample = Math.max(-1, Math.min(1, channelData[channel][frame]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true); offset += 2;
    }
    return new Blob([output], { type: "audio/wav" });
  }
  function initAudio() {
    let file = null, buffer = null, audioUrl = "";
    const run = $("#audio-run"), status = $("#audio-notice");
    if (typeof wireDropzone !== "function") return;
    wireDropzone($("#audio-file"), $("#audio-drop"), async (incoming) => {
      file = incoming[0] || null; buffer = null;
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (!file) return;
      releaseBlobLinks($("#audio-result")); $("#audio-result").hidden = true;
      $("#audio-start").value = "0";
      $("#audio-end").value = "";
      $("#audio-chip").textContent = file.name + " · " + bytesLabel(file.size);
      audioUrl = URL.createObjectURL(file); const player = $("#audio-player"); player.src = audioUrl; player.hidden = false;
      run.disabled = true; notice(status, "Reading audio on this device…");
      try {
        if (file.size > 150 * 1048576) throw new Error("This audio file exceeds the 150 MB memory limit.");
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) throw new Error("This browser does not support local audio decoding.");
        const context = new AudioContextClass();
        try { buffer = await context.decodeAudioData(await file.arrayBuffer()); } finally { await context.close(); }
        $("#audio-info").textContent = buffer.duration.toFixed(2) + " seconds · " + buffer.numberOfChannels + " channels · " + buffer.sampleRate.toLocaleString() + " Hz";
        $("#audio-end").value = buffer.duration.toFixed(2); $("#audio-end").max = buffer.duration; run.disabled = false;
        notice(status, "Decoded locally. Choose a start and end time.", "success");
      } catch (error) { buffer = null; $("#audio-info").textContent = "Could not read audio details."; notice(status, error.message || "Could not decode this audio format.", "error"); }
    });
    run.addEventListener("click", () => {
      if (!buffer) return;
      try {
        const start = Number($("#audio-start").value) || 0, end = $("#audio-end").value === "" ? buffer.duration : Number($("#audio-end").value);
        if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end > buffer.duration || end <= start) throw new Error("Choose a range inside the clip, with the end after the start.");
        const blob = makeWav(buffer, start, end);
        makeResult($("#audio-result"), blob, cleanFilename(baseName(file.name)) + "-trimmed.wav", (end - start).toFixed(2) + " seconds · " + bytesLabel(blob.size));
        notice(status, "WAV copy ready. The source was left unchanged.", "success");
      } catch (error) { notice(status, error.message || "Could not trim this audio.", "error"); }
    });
  }

  function initMetadata() {
    let file = null, bitmap = null;
    const preview = $("#metadata-preview"), ctx = preview.getContext("2d", { alpha: true });
    const format = $("#metadata-format"), qualityWrap = $("#metadata-quality-wrap"), status = $("#metadata-notice"), run = $("#metadata-run");
    const updateQuality = () => { qualityWrap.hidden = format.value === "image/png"; };
    format.addEventListener("change", updateQuality);
    $("#metadata-quality").addEventListener("input", () => { $("#metadata-quality-value").textContent = $("#metadata-quality").value + "%"; });
    if (typeof wireDropzone !== "function") return;
    wireDropzone($("#metadata-file"), $("#metadata-drop"), async (incoming) => {
      releaseBlobLinks($("#metadata-result")); $("#metadata-result").hidden = true;
      try {
        if (bitmap) bitmap.close();
        bitmap = null; file = null;
        const selected = incoming[0]; if (!selected) return;
        if (selected.size > 100 * 1048576) throw new Error("This image is over 100 MB. Choose a smaller file.");
        const loaded = await createImageBitmap(selected);
        if (loaded.width * loaded.height > 30000000) { loaded.close(); throw new Error("This image is very large. Resize it before removing metadata."); }
        bitmap = loaded; file = selected;
        const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
        preview.width = Math.max(1, Math.round(bitmap.width * scale)); preview.height = Math.max(1, Math.round(bitmap.height * scale));
        ctx.clearRect(0, 0, preview.width, preview.height); ctx.drawImage(bitmap, 0, 0, preview.width, preview.height);
        preview.hidden = false; $("#metadata-empty").hidden = true;
        $("#metadata-chip").textContent = file.name + " · " + bitmap.width + " × " + bitmap.height + " · " + bytesLabel(file.size);
        $("#metadata-result").hidden = true; run.disabled = false; notice(status, "Image loaded. Choose an output format.", "success");
      } catch (error) {
        bitmap = null; file = null; run.disabled = true;
        preview.hidden = true; $("#metadata-empty").hidden = false; $("#metadata-chip").textContent = "";
        $("#metadata-result").hidden = true;
        notice(status, error.message || "Could not open that image.", "error");
      }
    });
    run.addEventListener("click", async () => {
      if (!bitmap || !file) return;
      run.disabled = true;
      try {
        const canvas = document.createElement("canvas"); canvas.width = bitmap.width; canvas.height = bitmap.height;
        const context = canvas.getContext("2d", { alpha: format.value !== "image/jpeg" });
        if (format.value === "image/jpeg") { context.fillStyle = "#fff"; context.fillRect(0, 0, canvas.width, canvas.height); }
        context.drawImage(bitmap, 0, 0);
        const blob = await new Promise((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Could not encode that format.")), format.value, Number($("#metadata-quality").value) / 100));
        const ext = format.value === "image/jpeg" ? ".jpg" : format.value === "image/webp" ? ".webp" : ".png";
        makeResult($("#metadata-result"), blob, cleanFilename(baseName(file.name)) + "-clean" + ext, bytesLabel(blob.size));
        notice(status, "Clean copy ready. The original is unchanged.", "success");
      } catch (error) { notice(status, error.message || "Could not remove the metadata.", "error"); }
      finally { run.disabled = !file; }
    });
    updateQuality();
  }

  function randomIndex(max) {
    const ceiling = Math.floor(256 / max) * max, bytes = new Uint8Array(1);
    do { crypto.getRandomValues(bytes); } while (bytes[0] >= ceiling);
    return bytes[0] % max;
  }
  function initPassword() {
    const output = $("#password-output"), status = $("#password-notice");
    const generate = () => {
      const length = Number($("#password-length").value);
      if (!Number.isInteger(length) || length < 8 || length > 128) return notice(status, "Choose a whole number from 8 to 128.", "error");
      let groups = [];
      if ($("#password-lower").checked) groups.push("abcdefghijklmnopqrstuvwxyz");
      if ($("#password-upper").checked) groups.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
      if ($("#password-numbers").checked) groups.push("0123456789");
      if ($("#password-symbols").checked) groups.push("!@#$%^&*()-_=+[]{};:,.?");
      if ($("#password-avoid").checked) groups = groups.map((group) => group.replace(/[Il1O0]/g, ""));
      const alphabet = Array.from(new Set(groups.join("")));
      if (!alphabet.length) return notice(status, "Choose at least one character group.", "error");
      const required = groups.map((group) => group[randomIndex(group.length)]);
      while (required.length < length) required.push(alphabet[randomIndex(alphabet.length)]);
      for (let index = required.length - 1; index > 0; index--) {
        const swap = randomIndex(index + 1);
        [required[index], required[swap]] = [required[swap], required[index]];
      }
      output.value = required.join(""); $("#password-copy").disabled = false;
      $("#password-strength").textContent = length + " characters · pool of " + alphabet.length + " possible characters";
      notice(status, "Generated with the browser’s cryptographic random generator.", "success");
    };
    $("#password-run").addEventListener("click", generate);
    $("#password-copy").addEventListener("click", async () => { if (!await copyText(output.value)) { output.focus(); output.select(); notice(status, "Select the password and copy it with your keyboard."); } });
    generate();
  }

  function initCodec() {
    const input = $("#codec-input"), output = $("#codec-output"), status = $("#codec-notice"), copy = $("#codec-copy");
    copy.disabled = !output.value;
    const encodeBase64 = (value) => {
      const bytes = new TextEncoder().encode(value); let binary = "";
      for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
      return btoa(binary);
    };
    const decodeBase64 = (value) => {
      const binary = atob(value.trim()), bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    };
    const encodeHtml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;");
    const decodeHtml = (value) => value.replace(/&(#x[\da-f]{1,6}|#\d{1,7}|amp|lt|gt|quot|apos|nbsp);/gi, (entity, code) => {
      if (code[0] === "#") { const number = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1)); return number > 0 && number <= 0x10ffff && !(number >= 0xd800 && number <= 0xdfff) ? String.fromCodePoint(number) : entity; }
      return ({ amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: "\u00a0" })[code.toLowerCase()] ?? entity;
    });
    const convert = (direction) => {
      try {
        const format = $("#codec-format").value, value = input.value;
        output.value = format === "url" ? direction === "encode" ? encodeURIComponent(value) : decodeURIComponent(value)
          : format === "base64" ? direction === "encode" ? encodeBase64(value) : decodeBase64(value)
          : direction === "encode" ? encodeHtml(value) : decodeHtml(value);
        copy.disabled = !output.value;
        notice(status, direction === "encode" ? "Text encoded." : "Text decoded.", "success");
      } catch { output.value = ""; copy.disabled = true; notice(status, "That input is not valid for this format.", "error"); }
    };
    $("#codec-encode").addEventListener("click", () => convert("encode"));
    $("#codec-decode").addEventListener("click", () => convert("decode"));
    [input, $("#codec-format")].forEach((control) => control.addEventListener(control === input ? "input" : "change", () => { output.value = ""; copy.disabled = true; notice(status, "Input changed. Encode or decode it again."); }));
    output.addEventListener("input", () => { copy.disabled = !output.value; });
    copy.addEventListener("click", async () => { if (!await copyText(output.value)) { output.focus(); output.select(); notice(status, "Select the result and copy it with your keyboard."); } });
  }

  function initDates() {
    const start = $("#date-start"), end = $("#date-end"), difference = $("#date-difference");
    const parse = (value) => value ? new Date(value + "T00:00:00Z") : null;
    const format = (date) => new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeZone: "UTC" }).format(date);
    const updateDifference = () => {
      const first = parse(start.value), second = parse(end.value);
      if (!first || !second) { difference.textContent = "Choose both dates to see the difference."; return; }
      const days = Math.round((second - first) / 86400000), abs = Math.abs(days);
      difference.textContent = days === 0 ? "Same day · 0 days apart" : `${abs.toLocaleString()} ${abs === 1 ? "day" : "days"} ${days > 0 ? "from start to end" : "from end to start"}`;
    };
    start.addEventListener("input", updateDifference); end.addEventListener("input", updateDifference);
    const shift = (sign) => {
      const base = parse($("#date-shift-start").value), amount = Number($("#date-shift-days").value);
      if (!base || !Number.isSafeInteger(amount) || amount < 0 || amount > 1000000) { $("#date-shift-result").textContent = "Choose a date and a whole number of days from 0 to 1,000,000."; return; }
      base.setUTCDate(base.getUTCDate() + sign * amount);
      $("#date-shift-result").textContent = format(base) + " · " + base.toISOString().slice(0, 10);
    };
    $("#date-add").addEventListener("click", () => shift(1)); $("#date-subtract").addEventListener("click", () => shift(-1));
  }

  function initUuid() {
    const output = $("#uuid-output"), status = $("#uuid-notice");
    const makeUuid = () => {
      const bytes = new Uint8Array(16); crypto.getRandomValues(bytes); bytes[6] = (bytes[6] & 0x0f) | 0x40; bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    };
    const generate = () => {
      const count = Number($("#uuid-count").value);
      if (!Number.isInteger(count) || count < 1 || count > 100) { notice(status, "Choose a whole number from 1 to 100.", "error"); return; }
      const values = Array.from({ length: count }, makeUuid); output.value = $("#uuid-uppercase").checked ? values.map((value) => value.toUpperCase()).join("\n") : values.join("\n");
      notice(status, `${count} random version 4 ${count === 1 ? "ID" : "IDs"} generated.`, "success");
    };
    $("#uuid-run").addEventListener("click", generate);
    $("#uuid-download").addEventListener("click", () => { if (!output.value) generate(); if (output.value) saveBlob(new Blob([output.value + "\n"], { type: "text/plain;charset=utf-8" }), "toolish-uuids.txt"); });
    $("#uuid-copy").addEventListener("click", async () => { if (!output.value) generate(); if (output.value && !await copyText(output.value)) { output.focus(); output.select(); notice(status, "Select the IDs and copy them with your keyboard."); } });
    generate();
  }

  function initPalette() {
    const output = $("#palette-output"), status = $("#palette-notice");
    if (typeof wireDropzone !== "function") return;
    wireDropzone($("#palette-file"), $("#palette-drop"), async (files) => {
      const file = files[0]; if (!file) return;
      if (!file.type.startsWith("image/")) return notice(status, "Choose an image file.", "error");
      const url = URL.createObjectURL(file), image = new Image();
      try {
        image.src = url; await image.decode();
        const scale = Math.min(1, 128 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas"); canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d", { willReadFrequently: true }); context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data, groups = new Map();
        for (let index = 0; index < pixels.length; index += 4) {
          if (pixels[index + 3] < 128) continue;
          const rgb = [pixels[index], pixels[index + 1], pixels[index + 2]], key = rgb.map((part) => Math.floor(part / 32)).join(":");
          const group = groups.get(key) || { count: 0, sum: [0, 0, 0] }; group.count++;
          for (let channel = 0; channel < 3; channel++) group.sum[channel] += rgb[channel]; groups.set(key, group);
        }
        const colors = [...groups.values()].sort((a, b) => b.count - a.count).slice(0, 8).map((group) => group.sum.map((sum) => Math.round(sum / group.count)).map((part) => part.toString(16).padStart(2, "0")).join("").toUpperCase());
        output.replaceChildren();
        colors.forEach((hex) => {
          const color = "#" + hex, button = document.createElement("button"); button.type = "button"; button.className = "palette-swatch"; button.style.setProperty("--swatch", color); button.setAttribute("aria-label", "Copy " + color);
          const code = document.createElement("span"); code.className = "palette-code"; code.textContent = color; button.append(code);
          button.addEventListener("click", async () => { if (await copyText(color)) notice(status, `${color} copied.`, "success"); else notice(status, color + " · select and copy this value."); }); output.append(button);
        });
        notice(status, `${colors.length} representative colors sampled from ${file.name}.`, "success");
      } catch { notice(status, "The browser could not read that image.", "error"); }
      finally { URL.revokeObjectURL(url); }
    });
  }

  function initPdfStamp() {
    let file = null; const status = $("#pdfstamp-notice"), run = $("#pdfstamp-run");
    if (typeof wireDropzone !== "function") return;
    wireDropzone($("#pdfstamp-file"), $("#pdfstamp-drop"), (files) => {
      file = files[0] || null; $("#pdfstamp-chip").textContent = file ? `${file.name} · ${bytesLabel(file.size)}` : "";
      run.disabled = !file; notice(status, file ? "Ready. Choose whether to add page numbers, a watermark, or both." : "Choose a PDF.");
    });
    const opacity = $("#pdfstamp-opacity"), opacityValue = $("#pdfstamp-opacity-value");
    opacity.addEventListener("input", () => { opacityValue.textContent = opacity.value + "%"; });
    run.addEventListener("click", async () => {
      if (!file) return;
      const watermark = $("#pdfstamp-watermark").value.trim(), numbers = $("#pdfstamp-numbers").checked;
      if (!numbers && !watermark) return notice(status, "Select page numbers or enter watermark text.", "error");
      if (file.size > 150 * 1024 * 1024) return notice(status, "Choose a PDF smaller than 150 MB.", "error");
      try {
        run.disabled = true; notice(status, "Adding marks to the PDF…");
        const document = await PDFLib.PDFDocument.load(await file.arrayBuffer()), pages = document.getPages();
        const font = await document.embedFont(PDFLib.StandardFonts.Helvetica), gray = PDFLib.rgb(0.38, 0.39, 0.42);
        pages.forEach((page, index) => {
          const { width, height } = page.getSize();
          if (numbers) {
            const label = `${index + 1} / ${pages.length}`, size = 9, textWidth = font.widthOfTextAtSize(label, size);
            page.drawText(label, { x: Math.max(18, (width - textWidth) / 2), y: 18, size, font, color: gray });
          }
          if (watermark) {
            const size = Math.min(30, Math.max(18, width / 18)), textWidth = font.widthOfTextAtSize(watermark, size);
            page.drawText(watermark, { x: Math.max(12, (width - textWidth) / 2), y: height / 2, size, font, color: gray, opacity: Number(opacity.value) / 100 });
          }
        });
        const bytes = await document.save(), blob = new Blob([bytes], { type: "application/pdf" });
        const output = $("#pdfstamp-result"); makeResult(output, blob, baseName(file.name) + "-marked.pdf", `${pages.length} ${pages.length === 1 ? "page" : "pages"}`);
        notice(status, "Marked PDF is ready to download.", "success");
      } catch (error) { notice(status, error.message || "Could not mark that PDF.", "error"); }
      finally { run.disabled = !file; }
    });
  }

  const initializers = {
    cleanup: initCleanup, compare: initCompare, markdown: initMarkdown, json: initJson,
    csv: initCsv, archive: initArchive, rename: initRename, inspect: initInspect,
    checksum: initChecksum, qr: initQr, converter: initConverter, calculator: initCalculator,
    color: initColor, audio: initAudio, metadata: initMetadata, password: initPassword,
    codec: initCodec, dates: initDates, uuid: initUuid, palette: initPalette, pdfstamp: initPdfStamp,
  };
  window.initToolishExtraTool = function (name) {
    if (!initializers[name]) return false;
    initializers[name]();
    return true;
  };
})(); 
