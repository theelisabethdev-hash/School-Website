"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronIcon, PauseIcon, PlayIcon } from "./icons";
import { Container } from "./ui";

const INTERVAL_MS = 4000;
const SWIPE_PX = 48;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

type Position = { index: number; seen: readonly number[] };

const visit = ({ seen }: Position, index: number): Position => ({
  index,
  seen: seen.includes(index) ? seen : [...seen, index],
});

function subscribeToMotionPreference(onChange: () => void) {
  const query = matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const prefersReducedMotion = () => matchMedia(REDUCED_MOTION).matches;

const controlClass =
  "flex size-10 sm:size-11 items-center justify-center rounded-full border border-royal text-royal hover:bg-royal hover:text-white";

export default function BannerCarousel({ images, className = "" }: { images: string[]; className?: string }) {
  const count = images.length;
  const [position, setPosition] = useState<Position>({ index: 0, seen: [0] });
  const [pausedByUser, setPausedByUser] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [swipeStart, setSwipeStart] = useState<{ x: number; y: number } | null>(null);
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, () => false);

  const paused = pausedByUser ?? reducedMotion;
  const interrupted = pausedByUser === null && (hovered || focused);
  const running = !paused && !interrupted && !swipeStart && count > 1;
  const { index, seen } = position;
  const upNext = (index + 1) % count;

  const step = (delta: number) => setPosition((p) => visit(p, (p.index + delta + count) % count));

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setPosition((p) => visit(p, (p.index + 1) % count)), INTERVAL_MS);
    return () => clearInterval(timer);
  }, [running, index, count]);

  function startSwipe(e: React.TouchEvent) {
    const { clientX: x, clientY: y } = e.touches[0];
    setSwipeStart(e.touches.length === 1 ? { x, y } : null);
  }

  function endSwipe(e: React.TouchEvent) {
    setSwipeStart(null);
    if (!swipeStart) return;
    const dx = e.changedTouches[0].clientX - swipeStart.x;
    const dy = e.changedTouches[0].clientY - swipeStart.y;
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }

  return (
    <Container className={className}>
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="School banners"
        className="flex flex-col gap-4"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setFocused(true)}
        onBlur={(e) => e.currentTarget.contains(e.relatedTarget) || setFocused(false)}
      >
        <div
          className="relative aspect-[16/9] touch-pan-y touch-pinch-zoom overflow-hidden rounded-photo bg-mist shadow-raised sm:aspect-[1377/516]"
          aria-live={running ? "off" : "polite"}
          onTouchStart={startSwipe}
          onTouchEnd={endSwipe}
          onTouchCancel={() => setSwipeStart(null)}
        >
          {images.map(
            (src, i) =>
              (seen.includes(i) || i === upNext) && (
                <Image
                  key={`${src}-${i}`}
                  src={src}
                  alt="The Elisabeth Gauba School"
                  fill
                  sizes="(min-width: 1280px) 1216px, 100vw"
                  preload={i === 0}
                  aria-hidden={i !== index}
                  className={`object-cover transition-opacity duration-1000 ease-in-out ${i === index ? "opacity-100" : "opacity-0"}`}
                />
              ),
          )}
        </div>
        {count > 1 && (
          <div className="-ml-2 flex items-center sm:ml-0 sm:gap-6">
            <div className="flex flex-1 flex-wrap items-center">
              {images.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index}
                  onClick={() => setPosition((p) => visit(p, i))}
                  className="flex h-6 min-w-6 flex-1 items-center justify-center sm:flex-none sm:px-1"
                >
                  <span
                    className={`h-2 rounded-full bg-royal transition-all ${i === index ? "w-6" : "w-2 opacity-50"}`}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" aria-label={paused ? "Play" : "Pause"} onClick={() => setPausedByUser(!paused)} className={controlClass}>
                {paused ? <PlayIcon className="size-4" /> : <PauseIcon className="size-4" />}
              </button>
              <button type="button" aria-label="Previous slide" onClick={() => step(-1)} className={`${controlClass} max-sm:hidden`}>
                <ChevronIcon className="size-4 rotate-90" />
              </button>
              <button type="button" aria-label="Next slide" onClick={() => step(1)} className={`${controlClass} max-sm:hidden`}>
                <ChevronIcon className="size-4 -rotate-90" />
              </button>
            </div>
          </div>
        )}
      </div>
    </Container>
  );
}
