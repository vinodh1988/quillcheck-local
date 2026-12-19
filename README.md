# QuillCheck Local 0.4.0

An offline US English proofreading library for native text fields. [Try the live demo](https://vinodh1988.github.io/quillcheck-local/demo.html).

## Browser

~~~html
<textarea data-grammar spellcheck="false"></textarea>
<script src="https://cdn.jsdelivr.net/npm/quillcheck-local@0.4.0/quillcheck.js"></script>
<script>const controls = QuillCheck.attachAll()</script>
~~~

Alternatively load https://unpkg.com/quillcheck-local@0.4.0/quillcheck.js or copy quillcheck.js locally for offline use. The script includes the dictionary and makes no network requests.

Click a blue grammar or punctuation underline or a red spelling underline. Choose a correction or use the review buttons below the field. Escape closes the popup. Added words are shared in memory until reload. Refresh other open fields to update their suggestions.

## npm

~~~sh
npm install quillcheck-local@0.4.0
~~~

~~~js
const qc = require('quillcheck-local');
qc.addWords(['QuillCheck']);
console.log(qc.check('She has wrote the wrong adress.'));
console.log(qc.suggest('adress'));
~~~

In a browser, use qc.attach('#message', {debounce: 250, words: ['Acme']}) for one field. attachAll(selector, options) defaults to [data-grammar] and returns an array of controls. Call control.refresh() after programmatic changes and control.detach() before removing a field. Use only native textarea, text and search fields. Style .qc-panel and .qc-popup buttons with CSS.

## Behavior and limits

check(text, options) returns issues with ruleId, offset and length in UTF-16 units, original, replacement and message. Dictionary misses have a null replacement. Request candidates with suggest(word), which returns up to three words for inputs up to 24 characters. Set spelling to false to skip dictionary lookup while keeping explicit typo rules. The words option accepts an array of strings.

The grammar patterns cover selected agreement, repeated words, articles, punctuation and irregular verbs. Two verb patterns support 131 tested corrections. Names, regional variants and ambiguous sentences may trigger false positives. Suggestions always require review. Checks run synchronously. Large documents may be slow. Complex layouts, transformed fields and custom fonts can affect underline alignment.

## Development

Run npm ci, edit source.js or verbs.json, then npm run build and npm test. The generated quillcheck.js is committed for static hosting. Open demo.html directly to test offline.

MIT for the library. See THIRD-PARTY.txt for the bundled US English dictionary, nspell and is-buffer notices.

### Grammar analysis

parse(text) returns shallow clauses with UTF-16 token offsets, approximate tags, subject and verb token indices when recognized. It handles a limited vocabulary and simple intervening phrases. It does not resolve arbitrary English syntax. Checks include durations, mass nouns, comparisons and selected verb complements.

### Context and punctuation

The context option checks selected phrases for commonly confused words. The punctuation option controls spacing and punctuation. Both default to true. Contraction checks are separate. Overlapping edits are deferred until the next check. URLs, email addresses and single-line backtick spans are skipped.
