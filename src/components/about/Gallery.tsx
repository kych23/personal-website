import { useEffect, useRef, useState, type KeyboardEvent } from "react";

type Shared = { caption: string; place: string; date?: string };
export type GalleryItem = Shared &
  (
    | {
        kind: "photo";
        src: string;
        srcSet: string;
        width: number;
        height: number;
        alt: string;
      }
    | { kind: "video"; src: string; poster: string; description: string }
  );

interface Props {
  items: GalleryItem[];
}

// How long the track must be still before a swipe counts as settled.
const SETTLE_MS = 120;

/**
 * A CSS scroll-snap carousel: swipe or scroll natively, or use the arrow
 * buttons and arrow keys. The counter follows wherever the track settles.
 * Sliding is CSS `scroll-behavior`, so reduced motion makes it a jump.
 */
export default function Gallery({ items }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // The server renders the buttons before React can handle them; keep them
  // disabled until then so an early click isn't silently lost.
  const [ready, setReady] = useState(false);
  const last = items.length - 1;

  function go(target: number) {
    const el = track.current;
    if (!el) return;
    const next = Math.min(Math.max(target, 0), last);
    heading.current = next;
    setIndex(next);
    el.scrollTo({ left: next * el.clientWidth });
  }

  // Where a button or key last sent the track. Until it gets there, a pause
  // mid-scroll (a slow device) must not pull the counter back.
  const heading = useRef<number | null>(null);

  // The slide the track should show, readable from the listeners below.
  const shown = useRef(0);
  shown.current = index;

  useEffect(() => {
    setReady(true);
    const el = track.current;
    if (!el) return;

    // Follow swipes and scroll-wheel moves once the snap settles.
    let timer: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (el.clientWidth === 0) return;
        const at = Math.round(el.scrollLeft / el.clientWidth);
        if (heading.current !== null && at !== heading.current) return;
        heading.current = null;
        setIndex(at);
      }, SETTLE_MS);
    };

    // A resize, or the panel being hidden and shown again, can leave the
    // track between slides or back at 0; put the current slide back.
    const realign = new ResizeObserver(() => {
      if (el.clientWidth === 0) return;
      el.scrollTo({
        left: shown.current * el.clientWidth,
        behavior: "instant",
      });
    });

    // A swipe or wheel takes over from any button-driven scroll.
    const takeOver = () => {
      heading.current = null;
    };
    const manual = ["pointerdown", "wheel", "touchstart"] as const;

    el.addEventListener("scroll", onScroll, { passive: true });
    for (const type of manual) {
      el.addEventListener(type, takeOver, { passive: true });
    }
    realign.observe(el);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("scroll", onScroll);
      for (const type of manual) el.removeEventListener(type, takeOver);
      realign.disconnect();
    };
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowRight") go(index + 1);
    else if (event.key === "ArrowLeft") go(index - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(last);
    else return;
    event.preventDefault();
  }

  const button =
    "btn btn-secondary px-3 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <section aria-label="Gallery" aria-roledescription="carousel">
      <div
        ref={track}
        data-track
        role="group"
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-label="Slides, use the arrow keys to move"

        className="rounded-card flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] motion-reduce:scroll-auto"
      >
        {items.map((item, i) => (
          <figure
            key={item.src}
            data-slide
            aria-roledescription="slide"
            inert={i !== index}
            className="w-full shrink-0 snap-start"
          >
            <div className="bg-surface rounded-card flex h-[min(60vh,520px)] items-center justify-center overflow-hidden">
              {item.kind === "photo" ? (
                <img
                  src={item.src}
                  srcSet={item.srcSet}
                  sizes="(min-width: 1092px) 960px, 88vw"
                  width={item.width}
                  height={item.height}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              ) : (
                <video
                  src={item.src}
                  poster={item.poster}
                  controls
                  muted
                  playsInline
                  preload="none"
                  aria-describedby={`gallery-desc-${i}`}
                  className="h-full w-full object-contain"
                />
              )}
            </div>
            <figcaption className="mt-3">
              <span className="text-tag text-muted block font-mono uppercase">
                {[item.place, item.date].filter(Boolean).join(" · ")}
              </span>
              <span className="mt-1 block">{item.caption}</span>
              {item.kind === "video" && (
                <span id={`gallery-desc-${i}`} className="sr-only">
                  {item.description}
                </span>
              )}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          className={button}
          aria-label="Previous slide"
          disabled={!ready || index === 0}
          onClick={() => go(index - 1)}
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          className={button}
          aria-label="Next slide"
          disabled={!ready || index === last}
          onClick={() => go(index + 1)}
        >
          <span aria-hidden="true">→</span>
        </button>
        <p
          data-counter
          aria-live="polite"
          className="text-meta text-muted font-mono"
        >
          {index + 1} / {items.length}
        </p>
      </div>
    </section>
  );
}
