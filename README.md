# QuillCheck Local

An experimental English checker with seven pattern rules. No dependencies or network requests. Open demo.html locally to try it.

~~~html
<textarea data-grammar></textarea>
<script src="./quillcheck.js"></script>
<script>const controls = QuillCheck.attachAll()</script>
~~~

For npm, install the local tarball with npm install ./quillcheck-local-0.1.0.tgz and use:

~~~js
const { check, attach } = require('quillcheck-local');
console.log(check('He go to the ofice.'));
const control = attach('#message', { debounce: 250 }); // browser
control.refresh(); // after programmatic value changes
control.detach(); // remove listeners and panel
~~~

check returns an array with ruleId, offset and length in UTF-16 code units, original, replacement and message. attach accepts a selector or element. attachAll defaults to [data-grammar] and returns an array of controls. Use text/search inputs and textareas only. Style .qc-panel and its buttons in your CSS. Suggestions are reviewed individually and can be wrong, especially for questions, names and quotations. No full dictionary, inline highlighting or rich text support.

Run npm test for rule checks.

## Distribution

After npm publication, verify the exact version on both CDNs before using either script URL. For fully offline use, bundle quillcheck.js locally.

- https://cdn.jsdelivr.net/npm/quillcheck-local@0.1.0/quillcheck.js
- https://unpkg.com/quillcheck-local@0.1.0/quillcheck.js

## GitHub release

Load the versioned script from https://cdn.jsdelivr.net/gh/vinodh1988/quillcheck-local@v0.1.0/quillcheck.js or download it for offline use. The library itself makes no network requests. A CDN script requires a network request to load.

Licensed under MIT.
