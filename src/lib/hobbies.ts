import { getImage } from "astro:assets";
import { getCollection } from "astro:content";
import type { HobbyCard } from "@/components/about/HobbyGrid";
import { CARD_COUNT } from "@/lib/bento";
import { inOrder } from "@/lib/order";
import { assertInPublic } from "@/lib/public-files";

// The forest tile icons, inlined at build time.
const ICONS = import.meta.glob<string>(
  "/node_modules/bootstrap-icons/icons/{pc-display,controller,flag-fill,dribbble,egg-fried,fork-knife}.svg",
  { query: "?raw", import: "default", eager: true },
);

/** The six hobby cards, in grid order, ready for the bento island. */
export async function getHobbyCards(): Promise<HobbyCard[]> {
  const hobbies = inOrder(await getCollection("hobbies"), "hobbies");
  if (hobbies.length !== CARD_COUNT) {
    throw new Error(
      `The bento grid needs exactly ${CARD_COUNT} hobbies, not ${hobbies.length}`,
    );
  }

  return Promise.all(
    hobbies.map(async ({ id, data }) => {
      if (data.video) {
        assertInPublic(`Hobby "${id}"`, [data.video.src, data.video.poster]);
      }
      const icon =
        ICONS[`/node_modules/bootstrap-icons/icons/${data.icon}.svg`];
      if (!icon) throw new Error(`Hobby "${id}" names a missing icon`);
      return {
        id,
        name: data.name,
        line: data.line,
        paragraph: data.paragraph,
        icon,
        video: data.video,
        photos: await Promise.all(
          data.photos.map(async ({ src, alt }) => {
            const image = await getImage({
              src,
              widths: [400, 800],
              format: "webp",
            });
            return {
              src: image.src,
              srcSet: image.srcSet.attribute,
              width: src.width,
              height: src.height,
              alt,
            };
          }),
        ),
      };
    }),
  );
}
