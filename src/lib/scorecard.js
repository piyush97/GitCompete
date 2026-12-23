const PALETTES = {
  dark: {
    ink: "#171a2f",
    surface: "#222640",
    text: "#f6f7ff",
    secondary: "#b4bad8",
    signal: "#ffcc68",
  },
  light: {
    ink: "#f6f3ea",
    surface: "#fffaf0",
    text: "#121827",
    secondary: "#5a5f70",
    signal: "#8d3d1f",
  },
};

const ENTITIES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};
const escapeXml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => ENTITIES[character]);

const format = (value) => Number(value).toLocaleString("en-US");

// SVG text does not wrap, so shrink long strings (logins run to 39 characters).
const fit = (value, size, width) =>
  Math.min(size, Math.floor((width / (value.length * 0.74)) * 10) / 10);

function panel({ profile, score, stars }, x, winner, colors) {
  const login = `@${profile.login}`;
  const stats = `${format(stars)} stars · ${format(profile.followers)} followers · ${format(profile.public_repos)} repos`;
  const total = format(score);
  return `<g data-winner="${winner}">
    <rect x="${x}" y="100" width="340" height="160" rx="8" fill="${colors.surface}" stroke="${winner ? colors.signal : colors.secondary}" stroke-width="${winner ? 3 : 1}" stroke-opacity="${winner ? 1 : 0.35}"/>
    <text x="${x + 20}" y="136" font-size="${fit(login, 20, winner ? 215 : 300)}" font-weight="700" fill="${colors.text}">${escapeXml(login)}</text>
    ${winner ? `<text x="${x + 320}" y="136" font-size="13" font-weight="700" text-anchor="end" fill="${colors.signal}">WINNER</text>` : ""}
    <text x="${x + 20}" y="200" font-size="${fit(total, 50, 300)}" font-weight="800" fill="${winner ? colors.signal : colors.text}">${total}</text>
    <text x="${x + 20}" y="236" font-size="${fit(stats, 14, 300)}" fill="${colors.secondary}">${stats}</text>
  </g>`;
}

export function renderScorecard({ first, second, theme = "dark" }) {
  const colors = PALETTES[theme] ?? PALETTES.dark;
  const firstWins = first.score > second.score;
  const secondWins = second.score > first.score;
  const headline =
    firstWins || secondWins
      ? `@${(firstWins ? first : second).profile.login} takes this round.`
      : "A dead heat.";
  const title = `GitCompete: @${first.profile.login} ${format(first.score)}, @${second.profile.login} ${format(second.score)}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="360" viewBox="0 0 760 360" role="img" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif">
  <title>${escapeXml(title)}</title>
  <rect width="760" height="360" fill="${colors.ink}"/>
  <text x="32" y="38" font-size="14" fill="${colors.secondary}">GitCompete scorecard</text>
  <text x="32" y="74" font-size="${fit(headline, 26, 696)}" font-weight="800" fill="${colors.text}">${escapeXml(headline)}</text>
  ${panel(first, 32, firstWins, colors)}
  ${panel(second, 388, secondWins, colors)}
  <text x="32" y="298" font-size="14" fill="${colors.secondary}">Score = repository stars + (followers × 3) + (public repositories × 8)</text>
  <text x="32" y="328" font-size="14" font-weight="700" fill="${colors.text}">https://piyush97.github.io/GitCompete/</text>
</svg>`;
}
