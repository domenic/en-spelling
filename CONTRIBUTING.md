# Working on en-spelling

Run `npm ci` to install development dependencies, then `npm run check` and `npm test`.

## Changing the dictionary

Edit [lib/spellings.json](lib/spellings.json) directly. Keep each list sorted by the first word, with one lowercase pair per line. Include each inflected form you want to convert.

- `both` lists British spelling first, e.g. `["colour", "color"]`.
- `toUS` lists one-way conversions to American spelling, e.g. `["cheque", "check"]`.
- `toGB` lists one-way conversions to British spelling, e.g. `["cancelation", "cancellation"]`.

Check that each conversion preserves meaning, tense, and number. Consider the reverse direction separately. For example, converting every `check` to `cheque` would break `check the time`. Add examples and counterexamples to [test/spelling.mjs](test/spelling.mjs).
