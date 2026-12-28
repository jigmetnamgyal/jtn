// Draws the world as small squares, one path per country, into data/world.json.
// Run once with `npm run map`; the site only reads the result.
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoNaturalEarth1, geoPath, geoContains, geoCentroid, geoBounds } from "d3-geo";
import { feature } from "topojson-client";
import countries from "i18n-iso-countries";

const world = createRequire(import.meta.url)("world-atlas/countries-50m.json");
const W = 832, STEP = 7;
const land = feature(world, world.objects.countries).features.filter((f) => f.id !== "010"); // no Antarctica
const projection = geoNaturalEarth1().fitWidth(W, { type: "FeatureCollection", features: land });
const H = Math.ceil(geoPath(projection).bounds({ type: "FeatureCollection", features: land })[1][1]);
const list = land.map((f) => ({ f, code: countries.numericToAlpha2(String(f.id)), b: geoBounds(f) })).filter((c) => c.code);
const inBox = ([[w, s], [e, n]], [x, y]) => y >= s - 1 && y <= n + 1 && (w <= e ? x >= w - 1 && x <= e + 1 : x >= w - 1 || x <= e + 1);

const cells = new Map(); // "col,row" -> code
for (let r = 0; r * STEP < H; r++)
  for (let c = 0; c * STEP < W; c++) {
    const at = [c * STEP + STEP / 2, r * STEP + STEP / 2], p = projection.invert(at);
    const back = projection(p);
    if (Math.hypot(back[0] - at[0], back[1] - at[1]) > 1) continue; // past the edge of the world, where it starts again
    const hit = list.find((k) => inBox(k.b, p) && geoContains(k.f, p));
    if (hit) cells.set(`${c},${r}`, hit.code);
  }
// Small countries fall between the squares. Give each one its nearest square.
const count = {};
for (const code of cells.values()) count[code] = (count[code] ?? 0) + 1;
for (const { f, code } of list) {
  if (count[code]) continue;
  const [x, y] = projection(geoCentroid(f));
  const c0 = Math.floor(x / STEP), r0 = Math.floor(y / STEP);
  const near = [];
  for (let r = r0 - 2; r <= r0 + 2; r++) for (let c = c0 - 2; c <= c0 + 2; c++) near.push([Math.hypot((c + .5) * STEP - x, (r + .5) * STEP - y), `${c},${r}`]);
  near.sort((a, b) => a[0] - b[0]);
  const free = near.find(([, k]) => !cells.has(k) || count[cells.get(k)] > 3);
  if (!free) continue;
  if (cells.has(free[1])) count[cells.get(free[1])]--;
  cells.set(free[1], code); count[code] = 1;
}
const paths = {};
for (const [k, code] of cells) {
  const [c, r] = k.split(",").map(Number);
  paths[code] = (paths[code] ?? "") + `M${c * STEP + 1} ${r * STEP + 1}h5v5h-5z`;
}
writeFileSync("data/world.json", JSON.stringify({ w: W, h: H + 2, paths }));
console.log(Object.keys(paths).length, "countries,", cells.size, "squares, height", H, "Bhutan:", paths.BT);
