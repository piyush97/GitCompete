import test from "node:test";
import assert from "node:assert/strict";
import { renderScorecard } from "../src/lib/scorecard.js";

const developer = (login, score) => ({
  profile: { login, followers: 1200, public_repos: 34 },
  stars: 56,
  score,
});
const panels = (svg) => svg.match(/<g data-winner[\s\S]*?<\/g>/g);

function assertWellFormed(svg) {
  const open = [];
  for (const [, closing, name, selfClosing] of svg.matchAll(
    /<(\/?)([a-z]+)(?:\s[\w:-]+="[^"<]*")*\s*(\/?)>/gi,
  )) {
    if (closing) assert.equal(open.pop(), name);
    else if (!selfClosing) open.push(name);
  }
  assert.deepEqual(open, []);
  // Anything the tag pattern did not consume must be plain, escaped text.
  const text = svg.replace(/<\/?[a-z]+(?:\s[\w:-]+="[^"<]*")*\s*\/?>/gi, "");
  assert.doesNotMatch(text, /[<>]|&(?!(?:amp|lt|gt|quot|apos);)/);
}

test("highlights only the winner, in either position", () => {
  for (const [first, second, winner] of [
    [9000, 10, 0],
    [10, 9000, 1],
  ]) {
    const svg = renderScorecard({
      first: developer("alpha", first),
      second: developer("beta", second),
    });
    const cards = panels(svg);
    assert.equal(cards.length, 2);
    assert.match(cards[winner], /WINNER/);
    assert.match(cards[winner], /stroke="#ffcc68"/);
    assert.match(cards[winner], />9,000</);
    assert.doesNotMatch(cards[1 - winner], /WINNER|#ffcc68/);
    assert.match(cards[1 - winner], />10</);
    assert.match(svg, new RegExp(`@${["alpha", "beta"][winner]} takes this round`));
  }
});

test("a tie has no winner", () => {
  const svg = renderScorecard({
    first: developer("alpha", 50),
    second: developer("beta", 50),
  });
  assert.match(svg, /A dead heat\./);
  assert.doesNotMatch(svg, /WINNER|data-winner="true"|#ffcc68/);
});

test("escapes XML in logins", () => {
  const svg = renderScorecard({
    first: developer(`<script>"a"&'b'`, 2),
    second: developer("beta", 1),
  });
  assert.doesNotMatch(svg, /<script/);
  assert.match(svg, /@&lt;script&gt;&quot;a&quot;&amp;&apos;b&apos;/);
  assertWellFormed(svg);
});

test("both themes are well-formed 760x360 cards in their own palette", () => {
  const palettes = {
    dark: ["#171a2f", "#222640", "#f6f7ff", "#b4bad8", "#ffcc68"],
    light: ["#f6f3ea", "#fffaf0", "#121827", "#5a5f70", "#8d3d1f"],
  };
  const players = { first: developer("alpha", 2), second: developer("beta", 1) };
  for (const [theme, palette] of Object.entries(palettes)) {
    const svg = renderScorecard({ ...players, theme });
    assertWellFormed(svg);
    assert.match(svg, /width="760" height="360"/);
    assert.match(svg, /stars \+ \(followers × 3\) \+ \(public repositories × 8\)/);
    assert.match(svg, /https:\/\/piyush97\.github\.io\/GitCompete\//);
    assert.deepEqual(
      new Set(svg.match(/#[\da-f]{6}/g)),
      new Set(palette),
      theme,
    );
  }
  assert.equal(
    renderScorecard(players),
    renderScorecard({ ...players, theme: "dark" }),
  );
});

test("shrinks a 39-character login to fit its panel", () => {
  const login = "a".repeat(39);
  const svg = renderScorecard({
    first: developer(login, 2),
    second: developer("beta", 1),
  });
  const size = Number(
    svg.match(new RegExp(`font-size="([\\d.]+)"[^>]*>@${login}</text>`))[1],
  );
  // Bold system fonts average about 0.7em per character; 215 is the space beside WINNER.
  assert.ok(size * 0.7 * 40 <= 215, `font-size ${size}`);
});
