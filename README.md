# en-spelling

A JavaScript package for converting between American and British English spelling. Based on a simple deterministic dictionary lookup (not, e.g., machine learning).

```js
import { toGB, toUS } from "en-spelling";

toUS("before one realises"); // "before one realizes"
toUS("traveller’s cheque"); // "traveler’s check"
toGB("My favorite color is gray."); // "My favourite colour is grey."
```

## Details

Whitespace and punctuation are preserved, as seen above.

Capitalization is preserved: `toUS("Colour COLOUR colour CoLOUr") === "Color COLOR color CoLOr"`. For mixed-case words, inserted letters inherit the capitalization of the preceding letter (`toGB("colOr") === "colOUr"`), or of the first letter when inserted at the beginning of a word (`toGB("EstroGEN") === "OEstroGEN"`). Ordinary initial capitalization is handled separately, so `toGB("Estrogen") === "Oestrogen"`.

Only standalone words are converted. For example, `toGB()` converts the "color" in `"color-coded"`, `"color's"`, and `"color’s"`, but leaves `"color2"`, `"my_color"`, and `"coloré"` alone.

Where British English allows both "-ise" and "-ize" spellings, `toGB()` prefers the former: `toGB("colorize") === "colourise"`.

Some spelling variants, such as "dialog"/"dialogue", "disc"/"disk", or "gage"/"gauge", are left alone by both functions, as both spellings are legitimately used in both dialects. Although the exact usage split differs, the cases that need translating cannot be determined by simple dictionary lookup.

Applying the same function twice gives the same result: `toUS(toUS(x)) === toUS(x)` and `toGB(toGB(x)) === toGB(x)` for all strings `x`.

Applying both functions will _not_ necessarily recover the original text. For example:

- `toGB(toUS("cheque")) === "check"`, because while "cheque" is never correct in American English, "check" is sometimes correct in British English (e.g., in the phrase "check the time").
- `toUS(toGB("analyzes")) === "analyses"`, because while "analyze" is never correct in British English, "analyses" is fine in American English (as the plural of "analysis").

The functions are meant to operate on plain text, not, e.g., HTML markup or Markdown:

- `toGB("<input type=color>") === "<input type=colour>"`, turning a color input into a text input.
- `toUS("[Click here](./favorite-colours)") === "[Click here](./favorite-colors)"`, breaking the link.

The functions have no knowledge of proper names:

- `toGB("Ann Arbor") === "Ann Arbour"`
- `toGB("Gray's Anatomy") === "Grey's Anatomy"`
- `toUS("Grey's Anatomy") === "Gray's Anatomy"`
- `toUS("Louvre") === "Louver"`

To help ameliorate this failure mode, you can use the `lowercaseOnly` or `exceptions` options explained below.

## Options

The `lowercaseOnly: true` option can be used in settings where you're pretty sure any mixed-case or all-caps word is a proper noun or other special identifier: for example, when converting individual words or phrases.

```js
toGB("color", { lowercaseOnly: true }); // "colour"
toGB("Bob's Color Shop", { lowercaseOnly: true }); // "Bob's Color Shop"
```

The `exceptions` array can be used to exempt words or phrases:

```js
toUS("Grey is my favourite colour. Earl Grey is my favourite tea.", {
  exceptions: ["favourite", "Earl Grey"],
});
// "Gray is my favourite color. Earl Grey is my favourite tea."
```

Exception matching is done by exact string match on word boundaries, so e.g., `"Earl\nGrey"` or `"Earl Greyish"` would still be converted by the above call.

## Spelling data

The [spelling dictionary](lib/spellings.json) is maintained by hand. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to edit the dictionary.
