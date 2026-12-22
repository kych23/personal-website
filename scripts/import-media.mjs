#!/usr/bin/env node
/**
 * Turns the full-size originals in media-originals/ (gitignored) into the web
 * copies the site commits. Run with `npm run media`.
 *
 * - Photos: at most 2,000 px on the long edge, rotated upright, written as
 *   JPEG to src/assets/photos/ with all metadata (EXIF, GPS, XMP) dropped.
 *   Astro's <Image>/<Picture> make the AVIF/WebP sizes at build time.
 * - Videos: H.264 MP4 of 10 MB or less, at most 1,280 px on the long edge,
 *   that streams before it finishes downloading, plus a poster frame, in
 *   public/videos/. Needs ffmpeg (`brew install ffmpeg`).
 * - Favicon: a 64 px PNG fallback rendered from public/favicon.svg.
 *
 * Only files listed below are published, which keeps unchosen personal photos
 * out of the public repo. The script owns src/assets/photos/ and
 * public/videos/ and rebuilds them from scratch each run, so removing a line
 * here also removes its web copy.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import {
  MAX_VIDEO_BYTES,
  PHOTO_LONG_EDGE,
  VIDEO_LONG_EDGE,
} from "./media-limits.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const ORIGINALS = join(ROOT, "media-originals");
const PHOTOS_OUT = join(ROOT, "src/assets/photos");
const VIDEOS_OUT = join(ROOT, "public/videos");
const PUBLIC = join(ROOT, "public");

/** `from` is under media-originals/, `to` under src/assets/photos/. `crop`
 *  keeps part of the upright photo, as fractions of its width and height.
 *  `hide` blurs boxes past reading, as fractions of the finished photo. */
const PHOTOS = [
  // Home hero and About intro
  { from: "headshots/headshot1.png", to: "headshots/headshot.jpg" },
  { from: "headshots/casual_headshot.jpeg", to: "headshots/casual.jpg" },

  // About map: Seattle, San Francisco, Toronto, Ithaca
  {
    from: "about/seattle/the_land_squad_1.JPG",
    to: "places/seattle/shower-cabin.jpg",
  },
  { from: "about/seattle/mtsi_hike.jpg", to: "places/seattle/mount-si.jpg" },
  { from: "about/seattle/teambbq.jpg", to: "places/seattle/team-bbq.jpg" },
  {
    from: "about/seattle/mtrainier.jpeg",
    to: "places/seattle/mount-rainier.jpg",
  },
  {
    from: "about/sanfran/alcatraz.jpeg",
    to: "places/san-francisco/alcatraz.jpg",
  },
  {
    from: "about/sanfran/sfskyline.jpeg",
    to: "places/san-francisco/skyline.jpg",
  },
  {
    from: "about/sanfran/paintedladies.jpeg",
    to: "places/san-francisco/painted-ladies.jpg",
  },
  {
    from: "about/toronto/torontoskyline.jpeg",
    to: "places/toronto/skyline.jpg",
  },
  { from: "about/toronto/toronto3.jpeg", to: "places/toronto/piers.jpg" },
  {
    from: "about/toronto/niagarafalls.jpeg",
    to: "places/toronto/niagara-falls.jpg",
  },
  {
    from: "about/ithaca/northernlights.jpeg",
    to: "places/ithaca/northern-lights.jpg",
  },
  { from: "about/ithaca/libeslope.jpeg", to: "places/ithaca/libe-slope.jpg" },

  // About hobbies
  { from: "about/hobbies/gaming_pc.jpeg", to: "hobbies/gaming-pc.jpg" },
  { from: "about/hobbies/keyboard_1.jpeg", to: "hobbies/keyboard.jpg" },
  { from: "about/hobbies/snowboarding.jpg", to: "hobbies/snowboarding.jpg" },
  { from: "about/hobbies/golf_bag.jpeg", to: "hobbies/golf-bag.jpg" },
  {
    from: "about/food/gochujang_pasta.jpeg",
    to: "hobbies/food/gochujang-pasta.jpg",
  },
  { from: "about/food/gnocchi_pasta.jpeg", to: "hobbies/food/gnocchi.jpg" },
  { from: "about/food/homemade_pizza.jpeg", to: "hobbies/food/pizza.jpg" },
  { from: "about/food/sashimi_plate.jpeg", to: "hobbies/food/sashimi.jpg" },
  {
    from: "about/food/daeho_kalbijjim.jpeg",
    to: "hobbies/food/daeho-kalbijjim.jpg",
  },

  // LoRA case study poster
  {
    from: "miscellaneous/lora_presentation.jpg",
    to: "projects/lora-poster.jpg",
    crop: { left: 0.165, top: 0.255, width: 0.648, height: 0.63 },
    // The two NetIDs in the header, which are also email addresses.
    hide: [
      { left: 0.2985, top: 0.079, width: 0.0325, height: 0.022 },
      { left: 0.427, top: 0.083, width: 0.0305, height: 0.0235 },
    ],
  },
];

/** `posterAt` is the poster frame's time in seconds; check it by eye. */
const VIDEOS = [
  { from: "about/ithaca/chainsmokers.mov", name: "chainsmokers", posterAt: 12 },
  { from: "about/hobbies/golf.mov", name: "golf", posterAt: 1 },
];

// Fit within a square of `edge` px without enlarging; -2 keeps H.264's even sizes.
const fitVideo = (edge) =>
  `scale='if(gte(iw,ih),min(${edge},iw),-2)':'if(gte(iw,ih),-2,min(${edge},ih))'`;

function original(path) {
  const full = join(ORIGINALS, path);
  if (!existsSync(full)) {
    throw new Error(`Missing original: media-originals/${path}`);
  }
  return full;
}

function ffmpeg(args) {
  execFileSync(
    "ffmpeg",
    ["-hide_banner", "-loglevel", "error", "-y", ...args],
    {
      stdio: "inherit",
    },
  );
}

function requireFfmpeg() {
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
  } catch {
    throw new Error("ffmpeg not found; install it with `brew install ffmpeg`");
  }
}

/** A fractional box in pixels of a photo of the given size. */
const pixelBox = (box, { width, height }) => ({
  left: Math.round(box.left * width),
  top: Math.round(box.top * height),
  width: Math.round(box.width * width),
  height: Math.round(box.height * height),
});

/** Averages each box down to 3 by 1 pixels before smoothing it back up, so
 *  the text is gone rather than only softened. */
async function hideBoxes(image, boxes) {
  const { data, info } = await image
    .png()
    .toBuffer({ resolveWithObject: true });
  const patches = await Promise.all(
    boxes.map(async (box) => {
      const { left, top, width, height } = pixelBox(box, info);
      const average = await sharp(data)
        .extract({ left, top, width, height })
        .resize(3, 1, { fit: "fill" })
        .png()
        .toBuffer();
      const input = await sharp(average)
        .resize(width, height, { fit: "fill", kernel: "cubic" })
        .png()
        .toBuffer();
      return { input, left, top };
    }),
  );
  return sharp(data).composite(patches);
}

async function importPhoto({ from, to, crop, hide }) {
  const out = join(PHOTOS_OUT, to);
  mkdirSync(dirname(out), { recursive: true });
  // sharp drops all metadata unless asked to keep it; rotate() first applies
  // the EXIF orientation so the photo stays upright without it.
  const image = sharp(original(from)).rotate();
  if (crop) {
    const { autoOrient } = await image.metadata();
    image.extract(pixelBox(crop, autoOrient));
  }
  image.resize(PHOTO_LONG_EDGE, PHOTO_LONG_EDGE, {
    fit: "inside",
    withoutEnlargement: true,
  });
  const finished = hide ? await hideBoxes(image, hide) : image;
  await finished.jpeg({ quality: 82, mozjpeg: true }).toFile(out);
  return [out];
}

function importVideo({ from, name, posterAt }) {
  const input = original(from);
  const mp4 = join(VIDEOS_OUT, `${name}.mp4`);
  const poster = join(VIDEOS_OUT, `${name}-poster.jpg`);
  const draft = join(VIDEOS_OUT, `${name}.draft.mp4`);

  // The PRD's commands, plus a bitrate cap: at 1.5 Mbps video and 128 kbps
  // audio a clip stays under 10 MB up to about 50 s, where CRF alone gave a
  // 45 s concert clip 23 MB. -map_metadata -1 drops recording location.
  ffmpeg(
    [
      ["-i", input],
      ["-map_metadata", "-1"],
      ["-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p"],
      ["-crf", "23", "-maxrate", "1500k", "-bufsize", "3000k"],
      ["-vf", fitVideo(VIDEO_LONG_EDGE)],
      ["-c:a", "aac", "-b:a", "128k"],
      ["-movflags", "+faststart"],
      [draft],
    ].flat(),
  );

  // Check before publishing, so an oversized file never lands in public/.
  const { size } = statSync(draft);
  if (size > MAX_VIDEO_BYTES) {
    rmSync(draft);
    throw new Error(
      `${name}.mp4 would be ${(size / 1e6).toFixed(1)} MB (limit ` +
        `${MAX_VIDEO_BYTES / 1e6} MB); lower -maxrate or trim the clip`,
    );
  }
  renameSync(draft, mp4);

  ffmpeg(
    [
      ["-ss", String(posterAt), "-i", input],
      ["-frames:v", "1", "-q:v", "3"],
      ["-vf", fitVideo(VIDEO_LONG_EDGE)],
      [poster],
    ].flat(),
  );
  return [mp4, poster];
}

async function renderFavicon() {
  const out = join(PUBLIC, "favicon.png");
  await sharp(join(PUBLIC, "favicon.svg")).resize(64, 64).png().toFile(out);
  return out;
}

requireFfmpeg();
for (const dir of [PHOTOS_OUT, VIDEOS_OUT]) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

const written = [
  ...(await Promise.all(PHOTOS.map(importPhoto))).flat(),
  ...VIDEOS.flatMap(importVideo),
  await renderFavicon(),
];
for (const file of written) console.log(relative(ROOT, file));
