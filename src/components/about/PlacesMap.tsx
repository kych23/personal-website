import {
  FloatingFocusManager,
  FloatingPortal,
  flip,
  offset,
  shift,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
  autoUpdate,
} from "@floating-ui/react";
import {
  useEffect,
  useId,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { GalleryItem } from "./Gallery";

export interface MapPlace {
  id: string;
  name: string;
  line: string;
  items: GalleryItem[];
  /** The true point and the phone target, as fractions of the map. */
  pin: [number, number];
  phoneTarget: [number, number];
}

interface Props {
  places: MapPlace[];
  /** The static outline, rendered by Astro. */
  children: ReactNode;
}

const PHONE = "(max-width: 639px)";

/** "4 photos", "2 photos and 1 video", "no photos". */
export function describeCount(items: GalleryItem[]): string {
  const count = (kind: GalleryItem["kind"]) =>
    items.filter((item) => item.kind === kind).length;
  const plural = (n: number, word: string) =>
    `${n} ${word}${n === 1 ? "" : "s"}`;
  const parts = [
    count("photo") && plural(count("photo"), "photo"),
    count("video") && plural(count("video"), "video"),
  ].filter(Boolean);
  return parts.length ? parts.join(" and ") : "no photos";
}

function usePhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return phone;
}

const percent = (value: number) => `${value * 100}%`;

/** Keep a pin's tip inside the map: hang it inward near either side. */
const tipAlign = (x: number) =>
  x < 0.3 ? "left-0" : x > 0.7 ? "right-0" : "left-1/2 -translate-x-1/2";

/**
 * Pins over the drawn outline. A pin with photos opens a popover beside it
 * (a bottom panel on phones) showing one item at a time; a pin without
 * photos only shows its name and line on hover or focus.
 */
export default function PlacesMap({ places, children }: Props) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  // The name-and-line tip follows the pointer, else keyboard focus.
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const tipId = hoverId ?? focusId;
  // The pin the open popover hangs from.
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const phone = usePhone();

  useEffect(() => setReady(true), []);

  const { refs, floatingStyles, context } = useFloating({
    open: openId !== null,
    onOpenChange: (next) => {
      if (!next) setOpenId(null);
    },
    elements: { reference: anchor },
    placement: "right",
    middleware: [
      offset(14),
      flip({ boundary: frame ?? undefined, fallbackPlacements: ["left"] }),
      shift({ boundary: frame ?? undefined, padding: 8 }),
    ],
    whileElementsMounted: autoUpdate,
  });
  const { getFloatingProps } = useInteractions([
    useDismiss(context),
    useRole(context, { role: "dialog" }),
  ]);

  return (
    <div
      ref={setFrame}
      data-map
      data-ready={ready}
      className="border-line rounded-card bg-page relative overflow-hidden border"
    >
      {children}

      {/* Phone leader lines from a nudged target back to its true point. */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full sm:hidden"
      >
        {places.map(({ id, pin, phoneTarget }) =>
          pin[0] === phoneTarget[0] && pin[1] === phoneTarget[1] ? null : (
            <g key={id} className="stroke-accent fill-accent">
              <line
                x1={percent(pin[0])}
                y1={percent(pin[1])}
                x2={percent(phoneTarget[0])}
                y2={percent(phoneTarget[1])}
                strokeWidth={1}
              />
              <circle cx={percent(pin[0])} cy={percent(pin[1])} r={2} />
            </g>
          ),
        )}
      </svg>

      {places.map((place) => {
        const hasItems = place.items.length > 0;
        const selected = place.id === openId;
        return (
          <div
            key={place.id}
            // Positions live in custom properties so the phone layout can
            // swap in its nudged target from CSS.
            className="absolute top-(--y) left-(--x) -translate-x-1/2 -translate-y-1/2 max-sm:top-(--phone-y) max-sm:left-(--phone-x)"
            style={
              {
                "--x": percent(place.pin[0]),
                "--y": percent(place.pin[1]),
                "--phone-x": percent(place.phoneTarget[0]),
                "--phone-y": percent(place.phoneTarget[1]),
              } as CSSProperties
            }
          >
            <button
              type="button"
              aria-label={`${place.name}, ${describeCount(place.items)}`}
              aria-describedby={`${place.id}-line`}
              aria-haspopup={hasItems ? "dialog" : undefined}
              aria-expanded={hasItems ? selected : undefined}
              onClick={(event) => {
                if (!hasItems) return;
                setAnchor(event.currentTarget);
                setOpenId(selected ? null : place.id);
              }}
              onMouseEnter={() => setHoverId(place.id)}
              onMouseLeave={() => setHoverId(null)}
              onFocus={() => setFocusId(place.id)}
              onBlur={() => setFocusId(null)}
              className="group focus-visible:outline-accent flex size-7 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2"
            >
              <span
                data-dot
                className={`border-accent block rounded-full border-2 transition-[width,height] motion-reduce:transition-none ${
                  selected
                    ? "bg-accent size-4"
                    : "bg-page group-hover:bg-accent-wash size-3"
                }`}
              />
            </button>
            <span id={`${place.id}-line`} hidden>
              {place.line}
            </span>
            {tipId === place.id && !selected && (
              <span
                role="tooltip"
                className={`bg-page border-line rounded-card pointer-events-none absolute top-full z-10 mt-1 w-max max-w-56 border px-3 py-2 ${tipAlign(place.phoneTarget[0])}`}
              >
                <span className="text-ink block font-serif">{place.name}</span>
                <span className="text-muted text-meta block">{place.line}</span>
              </span>
            )}
            {/* Beside its own pin, so Tab leaves the popover for the next pin. */}
            {selected && (
              <FloatingPortal>
                <FloatingFocusManager context={context} modal={phone}>
                  <div
                    ref={refs.setFloating}
                    style={phone ? undefined : floatingStyles}
                    {...getFloatingProps()}
                    aria-labelledby={`${place.id}-title`}
                    className={`bg-page border-line z-30 border transition-[opacity,translate] duration-150 motion-reduce:duration-0 starting:translate-y-1 starting:opacity-0 ${
                      phone
                        ? "rounded-t-card fixed inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto p-5"
                        : "rounded-card w-80 p-4"
                    }`}
                  >
                    <Popover
                      key={place.id}
                      place={place}
                      onClose={() => setOpenId(null)}
                    />
                  </div>
                </FloatingFocusManager>
              </FloatingPortal>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Popover({ place, onClose }: { place: MapPlace; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const item = place.items[index];
  const descriptionId = useId();
  // The arrows wrap around, so neither is ever a dead end.
  const step = (by: number) =>
    setIndex((i) => (i + by + place.items.length) % place.items.length);

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 id={`${place.id}-title`} className="text-ink font-serif text-lg">
            {place.name}
          </h3>
          <p className="text-muted text-meta">{place.line}</p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="text-muted hover:text-ink -mt-1 -mr-1 flex size-8 cursor-pointer items-center justify-center rounded-full"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-4 stroke-current"
            strokeWidth={1.75}
          >
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
      </div>

      <figure data-item key={index} className="mt-3">
        {item.kind === "photo" ? (
          <img
            src={item.src}
            srcSet={item.srcSet}
            sizes="(max-width: 639px) 100vw, 320px"
            width={item.width}
            height={item.height}
            alt={item.alt}
            className="rounded-button aspect-[4/3] w-full object-cover"
          />
        ) : (
          <>
            <video
              src={item.src}
              poster={item.poster}
              controls
              muted
              playsInline
              preload="none"
              aria-describedby={descriptionId}
              className="rounded-button aspect-[4/3] w-full bg-black object-cover"
            />
            <span id={descriptionId} className="sr-only">
              {item.description}
            </span>
          </>
        )}
        <figcaption className="text-meta text-ink mt-2">
          {item.caption}
          {item.date && (
            <span className="text-muted ml-2 font-mono">{item.date}</span>
          )}
        </figcaption>
      </figure>

      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous item"
          onClick={() => step(-1)}
          className="btn btn-secondary cursor-pointer px-3"
        >
          ←
        </button>
        <div data-dots className="flex gap-1">
          {place.items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Item ${i + 1} of ${place.items.length}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => setIndex(i)}
              className="flex size-6 cursor-pointer items-center justify-center"
            >
              <span
                className={`block size-2 rounded-full ${i === index ? "bg-accent" : "bg-line"}`}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label="Next item"
          onClick={() => step(1)}
          className="btn btn-secondary cursor-pointer px-3"
        >
          →
        </button>
      </div>
    </>
  );
}
