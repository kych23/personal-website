import { existsSync } from "node:fs";
import { getImage } from "astro:assets";
import { getCollection, type CollectionEntry } from "astro:content";
import type { GalleryItem } from "@/components/about/Gallery";

export type Place = CollectionEntry<"places">;

/** Every map pin, in pin order. */
export async function getPlaces(): Promise<Place[]> {
  const places = await getCollection("places");
  const orders = places.map(({ data }) => data.order);
  if (new Set(orders).size !== orders.length) {
    throw new Error(`Two places share an order: ${orders.join(", ")}`);
  }
  // Photos are checked by image(); videos live in public/, so check them here.
  for (const { id, data } of places) {
    for (const media of data.media) {
      if (media.kind !== "video") continue;
      for (const path of [media.src, media.poster]) {
        if (!existsSync(`public${path}`)) {
          throw new Error(`Place "${id}" points at a missing file: ${path}`);
        }
      }
    }
  }
  return places.sort((a, b) => a.data.order - b.data.order);
}

/** Every photo and video from the map, in pin order, ready for the gallery. */
export async function getGalleryItems(places: Place[]): Promise<GalleryItem[]> {
  return Promise.all(
    places.flatMap(({ data: place }) =>
      place.media.map(async (media): Promise<GalleryItem> => {
        const shared = {
          caption: media.caption,
          date: media.date,
          place: place.name,
        };
        if (media.kind === "video") return { ...shared, ...media };
        const image = await getImage({
          src: media.src,
          widths: [480, 960, 1440],
          format: "webp",
        });
        return {
          ...shared,
          kind: "photo",
          alt: media.alt,
          src: image.src,
          srcSet: image.srcSet.attribute,
          width: media.src.width,
          height: media.src.height,
        };
      }),
    ),
  );
}
