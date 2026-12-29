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

## Comparison with other packages

I'm aware of three other npm packages in this space:

- [`american-british-english-translator`](https://github.com/hyperreality/American-British-English-Translator) identifies spelling differences, but also differences in vocabulary and meaning (e.g., "pants"). It reports these differences instead of returning converted text.
- [`translate-american-british-english`](https://github.com/arumi-s/translate-american-british-english) uses a modified version of the above package's spelling dictionary. It's the closest equivalent to `en-spelling`, but has a considerably smaller dictionary and some unfortunate conversions.
- [`@americanize/british-american-spellings`](https://github.com/iclanton/americanize) has a fairly comprehensive dictionary, and is particularly well suited to working with programming language identifiers. It provides individual word lookups and reports matches within text.

Here are some examples of where the conversion packages differ. For brevity, I'll call the latter two packages "translate" and "americanize".

I've italicized the results I'd want in each case, except for `favouriteColour`, where either behavior could be useful.

| Target | Input                       | en-spelling                   | translate                   | americanize                  |
| ------ | --------------------------- | ----------------------------- | --------------------------- | ---------------------------- |
| US     | traveller’s cheque          | _traveler’s check_            | traveler’s cheque           | _traveler’s check_           |
| US     | two snowploughs             | _two snowplows_               | two snowplow                | _two snowplows_              |
| US     | discolouration              | _discoloration_               | discolouration              | discolouration               |
| US     | a tonne of coal             | _a tonne of coal_             | a ton of coal               | _a tonne of coal_            |
| US     | Mum’s the word.             | _Mum’s the word._             | _Mum’s the word._           | Mom’s the word.              |
| US     | two analyses                | _two analyses_                | two analyzes                | two analyzes                 |
| US     | She analyses data.          | She analyses data.            | _She analyzes data._        | _She analyzes data._         |
| US     | spelt flour                 | _spelt flour_                 | _spelt flour_               | spelled flour                |
| US     | He spelt his name.          | He spelt his name.            | He spelt his name.          | _He spelled his name._       |
| US     | `favouriteColour`           | `favouriteColour`             | `favouriteColour`           | `favoriteColor`              |
| GB     | Check the color.            | _Check the colour._           | _Check the colour._         | Cheque the colour.           |
| GB     | I never tire of that story. | _I never tire of that story._ | I never tyre of that story. | I never tyre of that storey. |
| GB     | a flat tire                 | a flat tire                   | _a flat tyre_               | _a flat tyre_                |
| GB     | a computer program          | _a computer program_          | a computer programme        | _a computer program_         |
| GB     | a parking meter             | _a parking meter_             | a parking metre             | a parking metre              |
| GB     | a meter of fabric           | a meter of fabric             | _a metre of fabric_         | _a metre of fabric_          |

As you can see, `en-spelling` errs on the side of leaving ambiguous words alone.

Compared against `translate-american-british-english` v1.0.2 and `@americanize/british-american-spellings` v0.2.0.
