import { MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { computeLayout, type Slot } from "@/lib/bento";

export interface HobbyCard {
  id: string;
  name: string;
  line: string;
  paragraph: string;
  /** Inline SVG markup for the icon tile, from bootstrap-icons at build time. */
  icon: string;
  photos: {
    src: string;
    srcSet: string;
    width: number;
    height: number;
    alt: string;
  }[];
  video?: { src: string; poster: string; description: string };
}

interface Props {
  cards: HobbyCard[];
}

// Matches the grid's md and lg breakpoints below.
const COLUMN_QUERIES: [string, number][] = [
  ["(min-width: 1024px)", 3],
  ["(min-width: 768px)", 2],
];

function useColumns(): number {
  const [columns, setColumns] = useState(3);
  useEffect(() => {
    const queries = COLUMN_QUERIES.map(
      ([query, count]) => [window.matchMedia(query), count] as const,
    );
    const update = () =>
      setColumns(queries.find(([query]) => query.matches)?.[1] ?? 1);
    update();
    for (const [query] of queries) query.addEventListener("change", update);
    return () => {
      for (const [query] of queries)
        query.removeEventListener("change", update);
    };
  }, []);
  return columns;
}

const area = ({ row, column, rowSpan, columnSpan }: Slot): CSSProperties => ({
  gridRow: `${row} / span ${rowSpan}`,
  gridColumn: `${column} / span ${columnSpan}`,
});

const SLIDE = { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] } as const;

/**
 * Six hobby cards. Opening one grows it to 2×2 in place and the rest slide
 * into the free slots (positions from computeLayout); only one is open at a
 * time. Under reduced motion the cards jump instead of sliding.
 */
export default function HobbyGrid({ cards }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const columns = useColumns();
  const toggles = useRef<(HTMLButtonElement | null)[]>([]);
  const closer = useRef<HTMLButtonElement | null>(null);
  // Where focus goes after the next render: into the open card, or back.
  const focusNext = useRef<"close" | number | null>(null);

  useEffect(() => setReady(true), []);
  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === "close") closer.current?.focus();
    else if (target !== null) toggles.current[target]?.focus();
  }, [openIndex]);

  // With nothing open the grid flows on its own; placement only when open.
  const slots =
    openIndex === null ? null : computeLayout(openIndex, columns, cards.length);

  // Escape closes the open card wherever focus is, unless something
  // nearer (a map popover) already handled it.
  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      close(openIndex);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openIndex]);

  const open = (index: number) => {
    focusNext.current = "close";
    setOpenIndex(index);
  };
  const close = (index: number) => {
    focusNext.current = index;
    setOpenIndex(null);
  };

  return (
    <MotionConfig reducedMotion="user" transition={SLIDE}>
      <ul
        data-grid
        data-ready={ready}
        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {cards.map((card, index) => {
          const isOpen = index === openIndex;
          const panelId = `hobby-${card.id}`;
          return (
            <motion.li
              key={card.id}
              layout
              data-card
              data-open={isOpen || undefined}
              // Radius in style, where motion corrects it during the scale.
              style={{
                borderRadius: "var(--radius-card)",
                ...(slots ? area(slots[index]) : {}),
              }}
              className="group border-line bg-page hover:border-accent focus-within:border-accent relative border p-5 transition-[border-color,translate] duration-150 motion-safe:not-data-open:focus-within:-translate-y-0.5 motion-safe:not-data-open:hover:-translate-y-0.5"
            >
              <motion.div layout="position">
                <div
                  data-icon
                  aria-hidden="true"
                  className="bg-accent text-on-accent rounded-button flex size-10 items-center justify-center [&_svg]:size-5"
                  dangerouslySetInnerHTML={{ __html: card.icon }}
                />
                <h3 className="text-ink text-title mt-4 font-serif">
                  <button
                    ref={(el) => {
                      toggles.current[index] = el;
                    }}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => (isOpen ? close(index) : open(index))}
                    className={`cursor-pointer text-left ${
                      // Closed, the whole card is the click target.
                      isOpen ? "" : "after:absolute after:inset-0"
                    }`}
                  >
                    {card.name}
                  </button>
                </h3>
                <p data-line className="text-muted mt-1">
                  {card.line}
                </p>
              </motion.div>

              {/* The coursework tags' "+". Clicks pass through to the button
                  that covers the card; layout keeps it unstretched while the
                  card shrinks back. */}
              {!isOpen && (
                <motion.span
                  layout
                  data-cue
                  aria-hidden="true"
                  className="tag-accent group-hover:bg-accent group-hover:text-on-accent group-focus-within:bg-accent group-focus-within:text-on-accent text-body pointer-events-none absolute top-6 right-5 flex size-8 items-center justify-center p-0"
                >
                  +
                </motion.span>
              )}

              {/* On the card itself, not in an animated block, so it keeps
                  its corner while the card slides. */}
              {isOpen && (
                <>
                  <button
                    ref={closer}
                    type="button"
                    aria-label={`Close ${card.name}`}
                    onClick={() => close(index)}
                    className="text-muted hover:text-ink absolute top-3 right-3 flex size-9 cursor-pointer items-center justify-center rounded-full"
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
                </>
              )}
              {isOpen && (
                <motion.div
                  layout="position"
                  id={panelId}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-5"
                >
                  {(card.photos.length > 0 || card.video) && (
                    <div className="grid grid-cols-3 gap-2">
                      {card.photos.map((photo) => (
                        <img
                          key={photo.src}
                          src={photo.src}
                          srcSet={photo.srcSet}
                          sizes="(min-width: 1024px) 220px, 33vw"
                          width={photo.width}
                          height={photo.height}
                          alt={photo.alt}
                          loading="lazy"
                          className="rounded-button aspect-[3/4] w-full object-cover"
                        />
                      ))}
                      {card.video && (
                        <>
                          <video
                            src={card.video.src}
                            poster={card.video.poster}
                            controls
                            muted
                            playsInline
                            preload="none"
                            aria-describedby={`${panelId}-video`}
                            className="rounded-button aspect-[3/4] w-full bg-black object-cover"
                          />
                          <span id={`${panelId}-video`} className="sr-only">
                            {card.video.description}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                  <p className="text-ink mt-4">{card.paragraph}</p>
                </motion.div>
              )}
            </motion.li>
          );
        })}
      </ul>
    </MotionConfig>
  );
}
