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

// Match whole words, including adjacent non-ASCII letters and combining marks
// in the boundary check. A trailing hyphen can also mark a combining form.
function convert(text, dictionary, { lowercaseOnly = false, exceptions }) {
  const preserve = exceptions?.length ? exceptionMask(text, exceptions) : undefined;
  const words = /(?<![\p{L}\p{M}\p{N}_])[A-Za-z]+(?![\p{L}\p{M}\p{N}_])-?/gv;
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

// Mark every literal match in the original text so overlapping exceptions
// protect all their words, regardless of the order in which they're listed.
function exceptionMask(text, exceptions) {
  const mask = new Uint8Array(text.length);
  for (const exception of exceptions) {
    if (exception.length === 0) {
      continue;
    }
    let start = text.indexOf(exception);
    while (start !== -1) {
      const end = start + exception.length;
      if (
        !/[\p{L}\p{M}\p{N}_]$/v.test(text.slice(0, start)) &&
        !/^[\p{L}\p{M}\p{N}_]/v.test(text.slice(end))
      ) {
        mask.fill(1, start, end);
      }
      start = text.indexOf(exception, start + 1);
    }
  }
  return mask;
}

// Align unusual casing such as "snowPloW" with the new spelling. Inserted
// letters take the case of the preceding letter (or the first at the start).
// Only known dictionary entries reach this path, so both lengths are bounded.
function mixedCase(word, from, to) {
  const cost = Array.from({ length: from.length + 1 }, () => new Uint8Array(to.length + 1));
  for (let i = from.length; i >= 0; --i) {
    for (let j = to.length; j >= 0; --j) {
      if (i === from.length || j === to.length) {
        cost[i][j] = from.length - i + to.length - j;
      } else if (from[i] === to[j]) {
        cost[i][j] = cost[i + 1][j + 1];
      } else {
        cost[i][j] = 1 + Math.min(cost[i + 1][j + 1], cost[i + 1][j], cost[i][j + 1]);
      }
    }
  }

  let i = 0;
  let result = "";
  for (let j = 0; j < to.length; ++j) {
    while (i < from.length && from[i] !== to[j] && cost[i][j] === 1 + cost[i + 1][j]) {
      ++i;
    }
    if (i < from.length && (from[i] === to[j] || cost[i][j] === 1 + cost[i + 1][j + 1])) {
      ++i;
    }
    const source = Math.max(0, i - 1);
    result += word[source] === from[source] ? to[j] : to[j].toUpperCase();
  }
  return result;
}
