import spellings from "./spellings.json" with { type: "json" };

const american = new Map(spellings.toUS);
const british = new Map(spellings.toGB);
for (const [gb, us] of spellings.both) {
  american.set(gb, us);
  british.set(us, gb);
}

export function toUS(text, options = {}) {
  return convert(text, american, options);
}

export function toGB(text, options = {}) {
  return convert(text, british, options);
}

function wholeWord(pattern) {
  const wordChar = String.raw`[\p{L}\p{M}\p{N}_]`;
  return `(?<!${wordChar})${pattern}(?!${wordChar})`;
}

// A trailing hyphen can also mark a combining form.
const words = new RegExp(`${wholeWord("[A-Za-z]+")}-?`, "gv");

function convert(text, dictionary, { lowercaseOnly = false, exceptions }) {
  const preserve = exceptions?.length ? exceptionMask(text, exceptions) : undefined;
  return text.replace(words, (word, offset) => {
    const key = word.toLowerCase();
    if (preserve?.[offset] || (lowercaseOnly && word !== key)) {
      return word;
    }
    let replacement = dictionary.get(key);
    if (replacement === undefined && key.endsWith("-")) {
      const stem = dictionary.get(key.slice(0, -1));
      if (stem !== undefined) {
        replacement = `${stem}-`;
      }
    }
    if (replacement === undefined || key === word) {
      return replacement ?? word;
    }
    if (word === word.toUpperCase()) {
      return replacement.toUpperCase();
    }
    if (word.slice(1) === key.slice(1)) {
      return replacement[0].toUpperCase() + replacement.slice(1);
    }
    return mixedCase(word, key, replacement);
  });
}

function exceptionMask(text, exceptions) {
  const mask = new Uint8Array(text.length);
  for (const exception of exceptions) {
    if (exception.length === 0 || !text.includes(exception)) {
      continue;
    }
    // A lookahead finds both occurrences of "grey grey" in "grey grey grey".
    const pattern = new RegExp(`(?=${wholeWord(RegExp.escape(exception))})`, "gv");
    for (const { index } of text.matchAll(pattern)) {
      mask.fill(1, index, index + exception.length);
    }
  }
  return mask;
}

// When a spelling changes length, skip the extra letters if that lines the
// words back up. With equal lengths, look for a two-letter match so we
// realign "maneuvering" with "manoeuvring" but keep "er" → "re" positional.
function extraLetters(a, b) {
  const gap = a.length - b.length;
  if (gap === 0) {
    return a.startsWith(b.slice(0, 2), 1) ? 1 : 0;
  }
  return gap > 0 && a[gap] === b[0] ? gap : 0;
}

function mixedCase(word, from, to) {
  let result = "";
  let i = 0;
  for (let j = 0; j < to.length; ++j) {
    if (from[i] === to[j]) {
      result += word[i++];
      continue;
    }

    const input = from.slice(i);
    const output = to.slice(j);
    i += extraLetters(input, output);
    // Insertions reuse the preceding letter's case without consuming input.
    const source = extraLetters(output, input) ? Math.max(0, i - 1) : i++;
    result += word[source] === from[source] ? to[j] : to[j].toUpperCase();
  }
  return result;
}
