import test from "node:test";
import assert from "node:assert/strict";
import { playersFromSearch } from "../src/lib/players.js";

const cases = [
  ["", "", ""],
  ["?vs=piyush97", "", "piyush97"],
  ["?vs", "", "piyush97"],
  ["?vs=gaearon", "", "gaearon"],
  ["?challenger=torvalds", "torvalds", ""],
  ["?rival=gaearon", "", "gaearon"],
  ["?challenger=torvalds&vs=piyush97", "torvalds", "piyush97"],
  ["?challenger=torvalds&rival=gaearon", "torvalds", "gaearon"],
  ["?challenger=torvalds&rival=gaearon&vs=piyush97", "torvalds", "gaearon"],
];

for (const [search, challenger, rival] of cases)
  test(`resolves players from "${search}"`, () =>
    assert.deepEqual(playersFromSearch(search), { challenger, rival }));
