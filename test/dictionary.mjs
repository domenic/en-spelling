import assert from "node:assert/strict";
import { test } from "node:test";

import { toGB, toUS } from "en-spelling";

import spellings from "../lib/spellings.json" with { type: "json" };

function checkPairs(convert, pairs) {
  const sources = new Set();
  for (const [from, to] of pairs) {
    assert.ok(!sources.has(from), `duplicate source: ${from}`);
    sources.add(from);
    assert.notEqual(from, to);
    assert.match(from, /^[a-z]+-?$/v);
    assert.match(to, /^[a-z]+-?$/v);
    assert.equal(from.endsWith("-"), to.endsWith("-"));
    assert.equal(convert(from), to, from);
    assert.equal(convert(to), to, `not idempotent: ${from}`);
    assert.equal(convert(from.toUpperCase()), to.toUpperCase(), from);
  }
}

test("every US conversion is unambiguous and idempotent", () => {
  checkPairs(toUS, Iterator.concat(spellings.both, spellings.toUS));
});

test("every GB conversion is unambiguous and idempotent", () => {
  const reversed = spellings.both.values().map(([gb, us]) => [us, gb]);
  checkPairs(toGB, Iterator.concat(reversed, spellings.toGB));
});
