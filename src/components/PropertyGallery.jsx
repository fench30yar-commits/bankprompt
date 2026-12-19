import { useCallback, useEffect, useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ExpandIcon } from './Icons.jsx';
import { fa } from '../data/properties.js';

// Property gallery with thumbnails and a fullscreen viewer (keyboard + swipe friendly controls).
export default function PropertyGallery({ images, title }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const go = useCallback(
    (direction) => {
      setActive((index) => (index + direction + images.length) % images.length);
    },
    [images.length],
  );

  useEffect(() => {
    if (!lightbox) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => {
      if (event.key === 'Escape') setLightbox(false);
      // RTL: the "next" photo is to the left.
      else if (event.key === 'ArrowLeft') go(1);
      else if (event.key === 'ArrowRight') go(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [lightbox, go]);

  return (
    <div className="gallery">
      <div className="gallery__stage">
        <img
          key={images[active]}
          className="gallery__main"
          src={images[active]}
          alt={`${title} — تصویر ${fa(active + 1)} از ${fa(images.length)}`}
          width="1280"
          height="800"
        />
        <button type="button" className="gallery__expand" onClick={() => setLightbox(true)} aria-label="باز کردن نمایشگر تمام‌صفحه">
          <ExpandIcon width={18} height={18} />
          <span>نمایش گالری</span>
        </button>
        <span className="gallery__counter">
          {fa(active + 1)} / {fa(images.length)}
        </span>
        <button type="button" className="gallery__nav gallery__nav--prev" onClick={() => go(-1)} aria-label="تصویر قبلی">
          <ChevronLeftIcon />
        </button>
        <button type="button" className="gallery__nav gallery__nav--next" onClick={() => go(1)} aria-label="تصویر بعدی">
          <ChevronRightIcon />
        </button>
      </div>

      <ul className="gallery__thumbs" aria-label="تصاویر ملک">
        {images.map((src, index) => (
          <li key={src}>
            <button
              type="button"
              className={`gallery__thumb ${index === active ? 'is-active' : ''}`}
              onClick={() => setActive(index)}
              aria-label={`نمایش تصویر ${fa(index + 1)}`}
              aria-current={index === active ? 'true' : undefined}
            >
              <img src={src} alt="" loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>

      {lightbox && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} — نمایشگر تصویر`}
          onMouseDown={(e) => e.target === e.currentTarget && setLightbox(false)}
        >
          <button type="button" className="lightbox__close" onClick={() => setLightbox(false)} aria-label="بستن نمایشگر" autoFocus>
            <CloseIcon width={22} height={22} />
          </button>
          <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="تصویر قبلی">
            <ChevronLeftIcon width={26} height={26} />
          </button>
          <figure className="lightbox__figure">
            <img src={images[active]} alt={`${title} — تصویر ${fa(active + 1)} از ${fa(images.length)}`} />
            <figcaption>
              {title} · {fa(active + 1)} / {fa(images.length)}
            </figcaption>
          </figure>
          <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="تصویر بعدی">
            <ChevronRightIcon width={26} height={26} />
          </button>
        </div>
      )}
    </div>
  );
}
