// Draws the About map once, from Natural Earth (public domain), into
// src/data/map.json: the land, borders and lakes as SVG paths, and each
// place's pin projected into the same space. Nothing here runs in the
// browser. Run after changing a place's coordinates: npm run map
//
// Source files, kept out of git in media-originals/map/:
//   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
//   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_lakes.geojson
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { geoConicEqualArea, geoPath } from "d3-geo";
import yaml from "js-yaml";

const SOURCE = "media-originals/map";
const PLACES = "src/content/places";
const OUTPUT = "src/data/map.json";
const WIDTH = 960;
// Framed around the five places, not the whole country: far enough north to
// take in Toronto and leave room above Seattle, while the tips of Texas and
// Florida run off the bottom instead of showing mostly Mexico and the Gulf.
const BOUNDS = { west: -126, east: -66, south: 27.5, north: 51.5 };
const COUNTRIES = new Set(["USA", "CAN", "MEX"]);

const read = async (name) =>
  JSON.parse(await readFile(`${SOURCE}/${name}.geojson`, "utf8"));
const countries = (await read("ne_50m_admin_0_countries")).features.filter(
  (f) => COUNTRIES.has(f.properties.ADM0_A3),
);
const lakes = (await read("ne_50m_lakes")).features;

// A box drawn as a polygon, densified so its edges follow the projection.
const steps = 60;
const ring = [];
for (let i = 0; i <= steps; i++)
  ring.push([
    BOUNDS.west + ((BOUNDS.east - BOUNDS.west) * i) / steps,
    BOUNDS.south,
  ]);
for (let i = 0; i <= steps; i++)
  ring.push([
    BOUNDS.east,
    BOUNDS.south + ((BOUNDS.north - BOUNDS.south) * i) / steps,
  ]);
for (let i = steps; i >= 0; i--)
  ring.push([
    BOUNDS.west + ((BOUNDS.east - BOUNDS.west) * i) / steps,
    BOUNDS.north,
  ]);
for (let i = steps; i >= 0; i--)
  ring.push([
    BOUNDS.west,
    BOUNDS.south + ((BOUNDS.north - BOUNDS.south) * i) / steps,
  ]);
const frame = { type: "Polygon", coordinates: [ring.reverse()] };

// Albers-style equal-area conic, as US maps usually use.
const projection = geoConicEqualArea()
  .parallels([29.5, 45.5])
  .rotate([96, 0])
  .fitWidth(WIDTH, frame);
const [[, top], [, bottom]] = geoPath(projection).bounds(frame);
const HEIGHT = Math.round(bottom - top);
projection.clipExtent([
  [0, 0],
  [WIDTH, HEIGHT],
]);
const path = geoPath(projection).digits(1);

const pins = {};
const coordinatesById = {};
for (const file of (await readdir(PLACES)).filter((f) => f.endsWith(".yaml"))) {
  const id = file.replace(/\.yaml$/, "");
  const { coordinates } = yaml.load(
    await readFile(`${PLACES}/${file}`, "utf8"),
  );
  const point = projection(coordinates);
  if (
    !point ||
    point[0] < 0 ||
    point[0] > WIDTH ||
    point[1] < 0 ||
    point[1] > HEIGHT
  ) {
    throw new Error(`${id} at ${coordinates} falls outside the map`);
  }
  pins[id] = point.map((n) => Math.round(n * 10) / 10);
  coordinatesById[id] = coordinates;
}

// On the narrowest phone the map is about 335px wide, where the east-coast
// pins sit closer than their 28px targets. Spread the targets apart there
// (the page draws a leader line from each back to its true point), keeping
// every pin that is already clear where it is.
const PHONE_WIDTH = 335;
// Targets are 28px squares, so centres must differ by 30px along x or y.
const MIN_GAP = 30;
const scale = PHONE_WIDTH / WIDTH;
const phone = Object.fromEntries(
  Object.entries(pins).map(([id, [x, y]]) => [id, [x * scale, y * scale]]),
);
for (let pass = 0; pass < 2000; pass++) {
  let moved = false;
  const ids = Object.keys(phone);
  for (const [i, a] of ids.entries()) {
    for (const b of ids.slice(i + 1)) {
      const [ax, ay] = phone[a];
      const [bx, by] = phone[b];
      // Squares stay apart while either axis keeps them a full gap apart.
      if (Math.max(Math.abs(bx - ax), Math.abs(by - ay)) >= MIN_GAP) continue;
      const distance = Math.hypot(bx - ax, by - ay) || 0.01;
      const push = 0.5;
      const [ux, uy] = [(bx - ax) / distance, (by - ay) / distance];
      phone[a] = [ax - ux * push, ay - uy * push];
      phone[b] = [bx + ux * push, by + uy * push];
      moved = true;
    }
  }
  if (!moved) break;
  if (pass === 1999) {
    throw new Error("Could not spread the phone pin targets apart");
  }
}
const targets = Object.fromEntries(
  Object.entries(phone).map(([id, [x, y]]) => [
    id,
    [Math.round((x / scale) * 10) / 10, Math.round((y / scale) * 10) / 10],
  ]),
);

const map = {
  width: WIDTH,
  height: HEIGHT,
  countries: countries.map((f) => ({ id: f.properties.ADM0_A3, d: path(f) })),
  lakes: lakes
    .map((f) => path(f))
    .filter(Boolean)
    .join(""),
  /** The coordinates each pin was drawn from, to catch a stale map. */
  coordinates: coordinatesById,
  pins,
  /** Where each pin's target sits on phones; equal to the pin when clear. */
  phoneTargets: targets,
};
await mkdir("src/data", { recursive: true });
await writeFile(OUTPUT, `${JSON.stringify(map)}\n`);
console.log(
  `${OUTPUT}: ${WIDTH}×${HEIGHT}, ${Object.keys(pins).length} pins, ${(JSON.stringify(map).length / 1024).toFixed(0)} KB`,
);
