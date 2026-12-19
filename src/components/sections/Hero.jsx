import { useEffect, useRef, useState } from 'react';

/*
 * Scroll-driven hero (اسکرول‌محور).
 * The supplied video (ویدیو هیروسکشن.mp4) is NEVER played or looped. The user's
 * scroll position through a tall section drives video.currentTime from the first
 * frame to the last: scrolling DOWN moves the camera forward (exterior → interior),
 * scrolling UP reverses it. The scroll listener only stores the target progress;
 * all video seeking happens inside requestAnimationFrame with smoothing to avoid
 * stutter.
 *
 * Seeking performance note: for buttery scrubbing the source should be an H.264
 * MP4 with the moov atom at the front ("faststart"), frequent keyframes (ideally
 * one every 0.5–1s), a moderate resolution (<= 1280px wide) and a modest bitrate.
 * The bundled hero.mp4 follows these rules. A WebM (VP9) source can be added as an
 * extra <source> for browsers where it seeks faster.
 */

const SCROLL_HEIGHT_VH = 320; // total hero scroll distance (video plays over ~3.2 viewports)
const SMOOTHING = 0.16; // interpolation factor per frame (higher = tighter to scroll)
const MIN_SEEK_DELTA = 0.018; // seconds – ignore micro-seeks to prevent a seek flood
const TEXT_FADE_END = 0.26; // text is fully faded by this scroll progress

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export default function Hero() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const contentRef = useRef(null);
  const hintRef = useRef(null);

  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [status, setStatus] = useState('loading'); // loading | ready | fallback

  // Mutable animation values kept outside React state (no re-renders while scrolling).
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const lastSeekRef = useRef(-1);
  const durationRef = useRef(0);
  const readyRef = useRef(false);
  const rafRef = useRef(0);
  const visibleRef = useRef(true);

  // Track reduced-motion preference changes.
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setReduced(event.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);

  // Prepare the video element. It stays paused for the whole lifetime of the page.
  useEffect(() => {
    if (reduced) return undefined;
    const video = videoRef.current;
    if (!video) return undefined;

    video.muted = true;
    video.pause();

    const markReady = () => {
      if (!durationRef.current && Number.isFinite(video.duration)) {
        durationRef.current = video.duration;
      }
      readyRef.current = true;
      lastSeekRef.current = -1;
      setStatus('ready');
    };

    const onMetadata = () => {
      durationRef.current = Number.isFinite(video.duration) ? video.duration : 0;
      // Decode the first frame so it is visible before any scrolling.
      try {
        video.currentTime = 0.001;
      } catch {
        // Some browsers reject seeking before data is buffered; ignore.
      }
      // Show the video as soon as its first frame is available. Until then the
      // fallback image underneath stays visible, so an early reveal is safe.
      if (video.readyState >= 1) markReady();
    };
    const onReady = () => markReady();
    const onError = () => setStatus('fallback');
    const keepPaused = () => {
      if (!video.paused) video.pause();
    };
    // Some mobile browsers (iOS Safari) defer loading until the first interaction.
    const kickLoad = () => {
      if (!readyRef.current && video.readyState < 2) {
        try {
          video.load();
          video.pause();
        } catch {
          // Ignore reload errors; the error listener handles failure.
        }
      }
    };

    video.addEventListener('loadedmetadata', onMetadata);
    video.addEventListener('loadeddata', onReady);
    video.addEventListener('canplay', onReady);
    video.addEventListener('error', onError);
    video.addEventListener('play', keepPaused);
    video.addEventListener('playing', keepPaused);
    window.addEventListener('touchstart', kickLoad, { passive: true, once: true });

    // If the browser already cached metadata before listeners attached.
    if (video.readyState >= 1) onMetadata();
    if (video.readyState >= 2) onReady();

    return () => {
      video.removeEventListener('loadedmetadata', onMetadata);
      video.removeEventListener('loadeddata', onReady);
      video.removeEventListener('canplay', onReady);
      video.removeEventListener('error', onError);
      video.removeEventListener('play', keepPaused);
      video.removeEventListener('playing', keepPaused);
      window.removeEventListener('touchstart', kickLoad);
    };
  }, [reduced]);

  // Scroll → target progress → requestAnimationFrame → smoothed video seeking.
  useEffect(() => {
    if (reduced) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;

    const computeProgress = () => {
      const rect = section.getBoundingClientRect();
      const distance = section.offsetHeight - window.innerHeight;
      if (distance <= 0) return 0;
      return clamp(-rect.top / distance, 0, 1);
    };

    const onScroll = () => {
      targetRef.current = computeProgress();
    };

    const applyText = (progress) => {
      const content = contentRef.current;
      if (content) {
        const fade = clamp(1 - progress / TEXT_FADE_END, 0, 1);
        content.style.opacity = fade.toFixed(3);
        content.style.transform = `translate3d(0, ${(-progress * 46).toFixed(2)}px, 0)`;
        content.style.visibility = fade <= 0.01 ? 'hidden' : 'visible';
      }
      const hint = hintRef.current;
      if (hint) {
        hint.style.opacity = clamp(1 - progress / 0.12, 0, 1).toFixed(3);
      }
    };

    const tick = () => {
      rafRef.current = requestAnimationFrame(tick);
      if (!visibleRef.current) return;

      // Ease the rendered progress toward the scroll target.
      const target = targetRef.current;
      const current = currentRef.current;
      const next = Math.abs(target - current) < 0.0004 ? target : current + (target - current) * SMOOTHING;
      currentRef.current = next;

      applyText(next);

      const video = videoRef.current;
      const duration = durationRef.current;
      if (!video || !readyRef.current || !duration) return;

      const targetTime = clamp(next * duration, 0, duration);
      const last = lastSeekRef.current;
      if (last < 0 || Math.abs(targetTime - last) > MIN_SEEK_DELTA) {
        // Do not stack seeks on top of an unfinished one; the loop retries next frame.
        if (!video.seeking) {
          lastSeekRef.current = targetTime;
          try {
            video.currentTime = targetTime;
          } catch {
            // Ignore transient seek errors.
          }
        }
      }
    };

    // Only run the render loop while the hero is on screen.
    const observer = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0].isIntersecting;
      },
      { threshold: 0 },
    );
    observer.observe(section);

    onScroll();
    currentRef.current = targetRef.current; // start at the exact frame for the current scroll
    applyText(currentRef.current);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduced]);

  const showFallbackOnly = reduced || status === 'fallback';

  return (
    <section
      ref={sectionRef}
      className={`hero ${reduced ? 'hero--static' : ''} ${status === 'fallback' ? 'hero--fallback' : ''}`}
      data-scroll-vh={SCROLL_HEIGHT_VH}
      aria-label="املاک آریا — خانه‌های استثنایی و سرمایه‌گذاری‌های هوشمند"
    >
      <div className="hero__sticky">
        <div className={`hero__media ${status === 'ready' && !showFallbackOnly ? 'is-ready' : ''}`}>
          <img
            className="hero__fallback"
            src="/images/hero-fallback.jpg"
            alt="ویلای لوکس مدرن با دیوارهای شیشه‌ای سرتاسری و استخر بی‌نهایت در گرگ‌ومیش"
            fetchPriority="high"
            decoding="async"
          />
          {!showFallbackOnly && (
            <video
              ref={videoRef}
              className="hero__video"
              src="/media/hero.mp4"
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              tabIndex={-1}
              aria-hidden="true"
            />
          )}
          <div className="hero__overlay" aria-hidden="true" />
        </div>

        <div className="hero__content container" ref={contentRef}>
          <h1 className="hero__title">
            خانه‌هایی استثنایی
            <br />
            و سرمایه‌گذاری‌هایی هوشمند
          </h1>
          <p className="hero__subtitle">
            املاک ممتاز در بهترین موقعیت‌ها. با اطمینان خانه رؤیایی
            <br className="hero__br" /> یا سرمایه‌گذاری ایده‌آل خود را پیدا کنید.
          </p>
        </div>

        {!reduced && status === 'loading' && (
          <div className="hero__loader" role="status" aria-live="polite">
            <span>در حال آماده‌سازی نما</span>
            <span className="hero__loader-bar" aria-hidden="true" />
          </div>
        )}

        {!reduced && status === 'ready' && (
          <div className="hero__hint" ref={hintRef} aria-hidden="true">
            <span className="hero__hint-line" />
            <span>برای کاوش اسکرول کنید</span>
          </div>
        )}
      </div>
    </section>
  );
}
