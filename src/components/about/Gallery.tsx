// Adapted from https://reactbits.dev/components/depth-carousel
// Copyright David Haz. See ReactBits-LICENSE.md.
import gsap from "gsap";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import "./gallery.css";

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

const PREVIEWS = 3;
const MOUSE_DRAG_THRESHOLD = 44;
const TOUCH_DRAG_THRESHOLD = 22;
const WHEEL_THRESHOLD = 60;
const WHEEL_GAP_MS = 150;

function wrap(index: number, count: number) {
  return (index + count) % count;
}

interface DragState {
  x: number;
  y: number;
  preview?: number;
  startPos: number;
  moved: boolean;
  id: number;
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max);
export default function Gallery({ items }: Props) {
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const last = items.length - 1;
  const active = items[index];
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const spread = useRef(0);
  const dragRef = useRef<DragState | null>(null);
  const reducedRef = useRef(false);
  const posRef = useRef(0);
  const focusRef = useRef(0);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const layout = useCallback(
    (pos: number) => {
      const cfg = {
        count: items.length,
        depth: 175,
        spread: spread.current,
        tilt: 22,
        visibleCards: PREVIEWS,
        falloff: 0.14,
        blur: 3,
      };
      const n = cfg.count;
      if (!n) return;
      const dir = 1;

      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let d = i - pos;
        if (n > 1) {
          d = ((d % n) + n) % n;
          if (d > n / 2) d -= n;
        }

        const back = Math.max(0, d);
        const az = Math.abs(d);
        const shown = d > -1 && az < cfg.visibleCards + 1;

        const tz = -cfg.depth * d;
        const tx = dir * cfg.spread * d;
        const ry = dir * cfg.tilt * clamp(d, 0, 1);

        let opacity = d < 0 ? Math.max(0, 1 + d) : 1;
        opacity = shown ? Math.min(opacity, cfg.visibleCards + 1 - d) : 0;

        const brightness = Math.max(0.15, 1 - back * cfg.falloff);
        const blurPx =
          cfg.blur > 0
            ? Math.min(
                cfg.blur,
                (back / Math.max(1, cfg.visibleCards)) * cfg.blur,
              )
            : 0;
        const zi = Math.round(2000 - d * 20);

        el.style.transform = `translate(-50%, -50%) translateX(${tx.toFixed(2)}px) translateZ(${tz.toFixed(2)}px) rotateY(${ry.toFixed(3)}deg)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = `brightness(${brightness.toFixed(3)}) blur(${blurPx.toFixed(2)}px)`;
        el.style.zIndex = String(zi);
        el.style.pointerEvents = shown && opacity > 0.05 ? "auto" : "none";
      }
    },
    [items.length],
  );

  const tweenTo = useCallback(
    (target: number, animate: boolean) => {
      tweenRef.current?.kill();
      const cfg = { count: items.length, duration: 620, ease: "power3.out" };
      const proxy = { p: posRef.current };
      const dur = animate && !reducedRef.current ? cfg.duration / 1000 : 0;
      tweenRef.current = gsap.to(proxy, {
        p: target,
        duration: dur,
        ease: cfg.ease,
        onUpdate: () => {
          posRef.current = proxy.p;
          layout(proxy.p);
        },
        onComplete: () => {
          const n = cfg.count;
          if (n > 0) posRef.current = ((posRef.current % n) + n) % n;
          layout(posRef.current);
        },
      });
    },
    [layout, items.length],
  );

  const setFocus = useCallback(
    (rawIndex: number, animate = true) => {
      const n = items.length;
      if (!n) return;
      const idx = wrap(rawIndex, n);
      let delta = idx - posRef.current;
      if (n > 1) {
        delta = ((delta % n) + n) % n;
        if (delta > n / 2) delta -= n;
      }
      tweenTo(posRef.current + delta, animate);
      if (idx !== focusRef.current) {
        focusRef.current = idx;
        setIndex(idx);
      }
    },
    [tweenTo, items.length],
  );

  const navigateBy = useCallback(
    (step: number) => setFocus(focusRef.current + step, true),
    [setFocus],
  );

  useEffect(() => {
    reducedRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setReady(true);
    const el = track.current;
    if (!el) return;
    // Switching back to Map hides the panel without unmounting this island.
    function resize() {
      if (!el) return;
      if (!el.clientWidth) return video.current?.pause();
      spread.current = el.clientWidth * (el.clientWidth < 600 ? 0.07 : 0.1);
      layout(posRef.current);
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    // One horizontal trackpad gesture advances one slide. Vertical scrolling
    // and pinch-to-zoom stay with the page.
    let distance = 0;
    let previousTime = -Infinity;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY))
        return;
      event.preventDefault();
      const delta =
        event.deltaX * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1);
      // Momentum can accelerate again. Only a quiet interval releases
      // the gesture, even if the wheel changes direction mid-scroll.
      if (event.timeStamp - previousTime > WHEEL_GAP_MS) distance = 0;
      previousTime = event.timeStamp;
      if (Math.abs(distance) >= WHEEL_THRESHOLD) return;
      if (distance * delta < 0) distance = 0;
      distance += delta;
      if (Math.abs(distance) >= WHEEL_THRESHOLD) {
        const direction = Math.sign(distance);
        navigateBy(direction);
      }
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", wheel);
      observer.disconnect();
      tweenRef.current?.kill();
    };
  }, [layout, navigateBy]);

  useEffect(() => {
    video.current?.pause();
  }, [index]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight") setFocus(index + 1);
    else if (event.key === "ArrowLeft") setFocus(index - 1);
    else if (event.key === "Home") setFocus(0);
    else if (event.key === "End") setFocus(last);
    else return;
    event.preventDefault();
  }

  const onPointerDown = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      (e.target === video.current && video.current?.controls)
    )
      return;
    const card = (e.target as Element).closest<HTMLElement>("[data-preview]");
    e.currentTarget.setPointerCapture(e.pointerId);
    tweenRef.current?.kill();
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      preview: card ? Number(card.dataset.preview) : undefined,
      startPos: posRef.current,
      moved: false,
      id: e.pointerId,
    };
  }, []);

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || e.pointerId !== drag.id) return;

      const stepPx = Math.max(
        (cardRefs.current[focusRef.current]?.offsetWidth ?? 0) * 0.55,
        40,
      );
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 4) {
        drag.moved = true;
      }
      if (!drag.moved || reducedRef.current) return;
      posRef.current = drag.startPos - clamp(dx / stepPx, -1, 1);
      layout(posRef.current);
    },
    [layout],
  );

  function onPointerEnd(e: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.id) return;
    dragRef.current = null;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    const mouse = e.pointerType === "mouse";
    const threshold = mouse ? MOUSE_DRAG_THRESHOLD : TOUCH_DRAG_THRESHOLD;
    if (e.type !== "pointerup") return setFocus(focusRef.current);
    if (!drag.moved && drag.preview !== undefined && Math.hypot(dx, dy) < 4)
      return setFocus(drag.preview);
    if (
      Math.abs(dx) < threshold ||
      Math.abs(dx) <= Math.abs(dy) * (mouse ? 0.65 : 1)
    )
      return setFocus(focusRef.current);
    // Avoid projecting flick velocity across multiple photos.
    navigateBy(-Math.sign(dx));
  }
  if (!active) return null;
  const ratio = active.kind === "photo" ? active.width / active.height : 16 / 9;
  const button =
    "btn btn-secondary size-11 justify-center px-0 disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <section
      aria-label="Gallery"
      aria-roledescription="carousel"
      className="depth-gallery"
    >
      <div
        ref={track}
        data-track
        role="group"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerEnd}
        onPointerMove={onPointerMove}
        onLostPointerCapture={onPointerEnd}
        onPointerCancel={onPointerEnd}
        aria-label="Slides, use the arrow keys to move"
        className="depth-carousel rounded-card"
        style={
          {
            "--ratio": ratio,

            "--previews": Math.min(PREVIEWS, last),
          } as CSSProperties
        }
      >
        <div className="depth-carousel__stage">
          {items.map((item, i) => {
            const depth = wrap(i - index, items.length);
            return (
              <figure
                key={item.src}
                data-slide
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${items.length}`}
                aria-hidden={depth !== 0}
                data-preview={depth > 0 && depth <= PREVIEWS ? i : undefined}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="depth-carousel__card rounded-card bg-surface"
              >
                {item.kind === "photo" ? (
                  <img
                    src={item.src}
                    srcSet={item.srcSet}
                    sizes="(min-width: 1092px) 660px, 70vw"
                    width={item.width}
                    height={item.height}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <video
                    ref={video}
                    src={item.src}
                    poster={item.poster}
                    controls={depth === 0}
                    muted
                    playsInline
                    preload="none"
                    aria-describedby={`gallery-desc-${i}`}
                  />
                )}
                <figcaption className="sr-only">
                  {item.caption}
                  {item.kind === "video" && (
                    <span id={`gallery-desc-${i}`}>{item.description}</span>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
      <div className="mt-4 flex flex-col-reverse gap-4 sm:flex-row sm:justify-between">
        <div>
          <p className="text-tag text-muted font-mono uppercase">
            {[active.place, active.date].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-1">{active.caption}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3 self-start">
          <button
            type="button"
            className={button}
            aria-label="Previous slide"
            disabled={!ready || last === 0}
            onClick={() => navigateBy(-1)}
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            className={button}
            aria-label="Next slide"
            disabled={!ready || last === 0}
            onClick={() => navigateBy(1)}
          >
            <span aria-hidden="true">→</span>
          </button>
          <p
            aria-live="polite"
            aria-atomic="true"
            className="text-meta text-muted min-w-[7ch] font-mono"
          >
            <span data-counter>
              {index + 1} / {items.length}
            </span>
            <span className="sr-only">
              {" "}
              {active.place}. {active.caption}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
