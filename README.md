# en-spelling

Convert plain text to American or British English spelling. A small ES module with TypeScript declarations and no runtime dependencies.

```js
import { toGB, toUS } from "en-spelling";

toUS("before one realises"); // "before one realizes"
toUS("traveller’s cheque"); // "traveler’s check"
toGB("My favorite color is gray."); // "My favourite colour is grey."
```

Requires Node.js 22.18+ on the 22.x line, or Node.js 24+. The package also works in Deno.

## What changes?

Both functions accept a string and return a string. They replace known words, preserving punctuation, whitespace, and capitalization. They recognize hyphenated words one component at a time. Letters, combining marks, numbers, and underscores prevent a match inside a larger word or identifier. Only entries in the dictionary are converted, so `surprise` stays `surprise` even though `realise` becomes `realize`.

The British target uses `-ise` for words like `organise`. The American target accepts both British `colourise` and Oxford `colourize` as inputs.

Applying the same function twice gives the same result. Converting in the other direction needn't recover the original text.

- `toUS("cheque")` gives `"check"`. But `toGB("check the time")` leaves the verb alone. The same ambiguity applies to `tire`, `story`, `meter`, `license`, and `practice`.
- Both functions preserve `dialog` and `dialogue`, `disc` and `disk`, and `gage` and `gauge`. Those choices can depend on meaning.
- `toUS` leaves `cancellation`, `buses`, and `aesthetic` alone. It doesn't try to eliminate every spelling variant used in the US.

The converter doesn't identify proper nouns or interpret markup. It will change `Earl Grey` to `Earl Gray`. Pass only the plain text you want converted. For unusual mixed capitalization, case matching is best effort.

## Spelling data

The [spelling dictionary](lib/spellings.json) is maintained by hand. The initial word list came from the [English Speller Database](https://github.com/en-wl/wordlist). See [CONTRIBUTING.md](CONTRIBUTING.md) for how to edit the dictionary and [NOTICE.md](NOTICE.md) for attribution and terms.
