// src/components/GameCarousel.jsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

export default function GameCarousel({
  gameTitle = "Game",
  trailer, // optional YouTube embed URL
  images = [], // array of image URLs
  currentSlide, // controlled index (number)
  setCurrentSlide, // setter from parent
  autoPlay = true, // can disable autoplay if you want
  intervalMs = 4000, // autoplay interval
}) {
  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const timerRef = useRef(null);
  const ioRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  // Build slides once per inputs
  const slides = useMemo(() => {
    const video = trailer ? [{ type: "video", url: trailer }] : [];
    const pics = (images || []).map((url, i) => ({ type: "image", url, idx: i }));
    return [...video, ...pics];
  }, [trailer, images]);

  const slidesCount = slides.length;

  // Prefer reduced motion
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  // Ensure currentSlide is always within bounds if slides change
  useEffect(() => {
    if (!Number.isInteger(currentSlide)) return;
    if (slidesCount === 0) return;
    if (currentSlide > slidesCount - 1) setCurrentSlide(0);
    if (currentSlide < 0) setCurrentSlide(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slidesCount]);

  // Autoplay (respect motion preference, pause, visibility, and count)
  useEffect(() => {
    if (prefersReducedMotion || isPaused || !isVisible || !autoPlay || slidesCount <= 1) return;
    if (typeof window === "undefined") return;

    timerRef.current = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slidesCount);
    }, intervalMs);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [
    autoPlay,
    prefersReducedMotion,
    isPaused,
    isVisible,
    slidesCount,
    intervalMs,
    setCurrentSlide,
  ]);

  // Pause when document is hidden
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVis = () => setIsVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    onVis();
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Pause when carousel scrolled off-screen
  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    const node = trackRef.current?.parentElement; // wrapper that holds arrows + track
    if (!node) return;
    ioRef.current = new IntersectionObserver(
      (entries) => {
        const e = entries[0];
        setIsVisible(!!e?.isIntersecting);
      },
      { threshold: 0.15 }
    );
    ioRef.current.observe(node);
    return () => {
      try {
        ioRef.current?.disconnect();
      } catch {}
      ioRef.current = null;
    };
  }, []);

  // Scroll to active slide
  useEffect(() => {
    const el = slideRefs.current[currentSlide];
    if (el?.scrollIntoView) {
      el.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    }
  }, [currentSlide]);

  // Keyboard support
  const onKeyDown = useCallback(
    (e) => {
      if (slidesCount <= 1) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCurrentSlide((prev) => (prev === 0 ? slidesCount - 1 : prev - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setCurrentSlide((prev) => (prev === slidesCount - 1 ? 0 : prev + 1));
      }
    },
    [setCurrentSlide, slidesCount]
  );

  const goPrev = useCallback(
    () => setCurrentSlide((prev) => (prev === 0 ? slidesCount - 1 : prev - 1)),
    [setCurrentSlide, slidesCount]
  );
  const goNext = useCallback(
    () => setCurrentSlide((prev) => (prev === slidesCount - 1 ? 0 : prev + 1)),
    [setCurrentSlide, slidesCount]
  );
  const goTo = useCallback((idx) => setCurrentSlide(idx), [setCurrentSlide]);

  if (!slidesCount) return null;

  return (
    <section
      className="mb-8"
      aria-roledescription="carousel"
      aria-label={`${gameTitle} media carousel`}
      onKeyDown={onKeyDown}
    >
      <div
        className="relative mb-10 outline-none"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        <div className="flex items-center justify-center">
          {/* Prev */}
          <button
            type="button"
            className="p-2 rounded-full bg-white shadow-2xl hover:bg-gray-100 absolute left-0 top-1/2 -translate-y-1/2 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            onClick={goPrev}
            aria-label="Previous slide"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Track */}
          <div
            className="flex overflow-x-auto gap-6 px-6 w-full scroll-smooth scrollbar-hide focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            style={{
              scrollSnapType: "x mandatory",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
            ref={trackRef}
            tabIndex={0}
            role="group"
            aria-label="Slides"
          >
            {slides.map((slide, idx) => {
              const id = `slide-${idx}`;
              const key = `${slide.type}:${slide.url}:${idx}`;
              return (
                <figure
                  key={key}
                  id={id}
                  ref={(el) => (slideRefs.current[idx] = el)}
                  className="min-w-[320px] max-w-[350px] h-56 rounded-2xl overflow-hidden shadow-lg bg-white border border-gray-100 flex-shrink-0 relative"
                  style={{ scrollSnapAlign: "start" }}
                  aria-roledescription="slide"
                  aria-label={`Slide ${idx + 1} of ${slidesCount}`}
                >
                  {slide.type === "video" ? (
                    <div className="w-full h-full flex items-center justify-center bg-black">
                      <iframe
                        src={slide.url}
                        title={`${gameTitle} trailer`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        loading="lazy"
                        className="w-full h-full min-h-[222px] aspect-video"
                        frameBorder={0}
                      />
                    </div>
                  ) : (
                    <img
                      src={slide.url}
                      alt={`${gameTitle} screenshot ${idx + 1}`}
                      className="object-cover w-full h-full"
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <figcaption className="absolute bottom-2 right-4 text-xs bg-black/60 px-2 py-1 text-white rounded">
                    {idx + 1}/{slidesCount}
                  </figcaption>
                </figure>
              );
            })}
          </div>

          {/* Next */}
          <button
            type="button"
            className="p-2 rounded-full bg-white shadow hover:bg-gray-100 absolute right-0 top-1/2 -translate-y-1/2 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            onClick={goNext}
            aria-label="Next slide"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-3" role="tablist" aria-label="Slide selectors">
          {slides.map((_, idx) => (
            <button
              key={`dot-${idx}`}
              role="tab"
              aria-selected={idx === currentSlide}
              aria-controls={`slide-${idx}`}
              className={`w-3 h-3 rounded-full border transition-all duration-200 ${
                idx === currentSlide
                  ? "bg-gray-800 border-gray-900 scale-110"
                  : "bg-gray-300 border-gray-400"
              }`}
              onClick={() => goTo(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              type="button"
            />
          ))}
        </div>

        {/* Live region for screen readers (quiet while autoplay is running) */}
        <div className="sr-only" aria-live={autoPlay && !isPaused ? "off" : "polite"}>
          Showing slide {currentSlide + 1} of {slidesCount}
        </div>
      </div>
    </section>
  );
}
