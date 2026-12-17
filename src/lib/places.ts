import { existsSync } from "node:fs";
import { getImage } from "astro:assets";
import { getCollection, type CollectionEntry } from "astro:content";
import type { GalleryItem } from "@/components/about/Gallery";
import type { MapPlace } from "@/components/about/PlacesMap";
import map from "@/data/map.json";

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

/** Every pin for the map island, placed as fractions of the drawn map. */
export async function getMapPlaces(places: Place[]): Promise<MapPlace[]> {
  const pins: Record<string, number[]> = map.pins;
  const targets: Record<string, number[]> = map.phoneTargets;
  const drawn: Record<string, number[]> = map.coordinates;
  const fraction = ([x, y]: number[]): [number, number] => [
    x / map.width,
    y / map.height,
  ];
  return Promise.all(
    places.map(async (place) => {
      const pin = pins[place.id];
      const target = targets[place.id];
      const drawnFrom = drawn[place.id]?.join();
      if (!pin || !target || drawnFrom !== place.data.coordinates.join()) {
        throw new Error(
          `src/data/map.json is out of date for "${place.id}"; run npm run map`,
        );
      }
      return {
        id: place.id,
        name: place.data.name,
        line: place.data.line,
        items: await getGalleryItems([place]),
        pin: fraction(pin),
        phoneTarget: fraction(target),
      };
    }),
  );
}
