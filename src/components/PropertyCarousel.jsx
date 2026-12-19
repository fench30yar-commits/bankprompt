import { useCallback, useEffect, useRef, useState } from 'react';
import PropertyCard from './PropertyCard.jsx';
import { ArrowLeftIcon, ArrowRightIcon } from './Icons.jsx';
import { fa } from '../data/properties.js';

// Horizontal, swipeable property carousel with mouse drag, touch swipe and keyboard support.
// Direction-aware: in RTL the track starts on the right, so "next" moves left (negative scrollLeft).
export default function PropertyCarousel({ properties, label = 'املاک ویژه' }) {
  const trackRef = useRef(null);
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false, pointerId: null });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const isRtl = (el) => getComputedStyle(el).direction === 'rtl';

  const updateButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    // Reading distance from the start edge; works for LTR (>= 0) and RTL (<= 0).
    const travelled = Math.abs(el.scrollLeft);
    setCanPrev(travelled > 8);
    setCanNext(travelled + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    updateButtons();
    el.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons);
    return () => {
      el.removeEventListener('scroll', updateButtons);
      window.removeEventListener('resize', updateButtons);
    };
  }, [updateButtons]);

  const scrollByCard = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector('.property-card');
    const step = card ? card.offsetWidth + 20 : el.clientWidth * 0.8;
    const sign = isRtl(el) ? -1 : 1;
    el.scrollBy({ left: sign * direction * step, behavior: 'smooth' });
  };

  const onPointerDown = (event) => {
    // Touch and pen use native horizontal scrolling for the smoothest feel; custom drag is for mouse only.
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const el = trackRef.current;
    drag.current = {
      active: true,
      startX: event.clientX,
      startScroll: el.scrollLeft,
      moved: false,
      pointerId: event.pointerId,
    };
  };

  const onPointerMove = (event) => {
    const state = drag.current;
    const el = trackRef.current;
    if (!state.active || !el || event.pointerId !== state.pointerId) return;
    const dx = event.clientX - state.startX;
    if (!state.moved && Math.abs(dx) > 6) {
      state.moved = true;
      el.classList.add('is-dragging');
      try {
        el.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture can fail on some touch browsers; dragging still works.
      }
    }
    if (state.moved) {
      event.preventDefault();
      // In RTL, moving the pointer left must decrease scrollLeft (toward negative values).
      el.scrollLeft = state.startScroll + (isRtl(el) ? dx : -dx);
    }
  };

  const endDrag = (event) => {
    const state = drag.current;
    const el = trackRef.current;
    if (!state.active || (event && event.pointerId !== state.pointerId)) return;
    state.active = false;
    if (el) {
      el.classList.remove('is-dragging');
      try {
        if (state.pointerId !== null && el.hasPointerCapture(state.pointerId)) {
          el.releasePointerCapture(state.pointerId);
        }
      } catch {
        // Ignore release errors.
      }
    }
    // Keep the "moved" flag briefly so the click that follows a drag is ignored.
    window.setTimeout(() => {
      drag.current.moved = false;
    }, 40);
  };

  const onClickCapture = (event) => {
    if (drag.current.moved) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const onKeyDown = (event) => {
    const el = trackRef.current;
    const rtl = el ? isRtl(el) : true;
    const nextKey = rtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === nextKey) {
      event.preventDefault();
      scrollByCard(1);
    } else if (event.key === prevKey) {
      event.preventDefault();
      scrollByCard(-1);
    }
  };

  return (
    <div
      className="carousel"
      role="region"
      aria-roledescription="کاروسل"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        className="carousel__arrow carousel__arrow--prev"
        onClick={() => scrollByCard(-1)}
        aria-label="نمایش املاک قبلی"
        disabled={!canPrev}
      >
        <ArrowLeftIcon />
      </button>

      <div
        className="carousel__track"
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(event) => event.preventDefault()}
      >
        {properties.map((property, index) => (
          <div className="carousel__slide" key={property.id} aria-label={`${fa(index + 1)} از ${fa(properties.length)}`}>
            <PropertyCard property={property} variant={index === 0 ? 'wide' : 'default'} />
          </div>
        ))}
      </div>

      <button
        type="button"
        className="carousel__arrow carousel__arrow--next"
        onClick={() => scrollByCard(1)}
        aria-label="نمایش املاک بعدی"
        disabled={!canNext}
      >
        <ArrowRightIcon />
      </button>
    </div>
  );
}
