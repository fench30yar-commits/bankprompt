import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { PhoneIcon } from './Icons.jsx';
import { site } from '../data/properties.js';

const links = [
  { label: 'صفحه اصلی', to: '/' },
  { label: 'املاک', to: '/properties' },
  { label: 'درباره ما', to: '/#about' },
  { label: 'خدمات', to: '/#services' },
  { label: 'تیم', to: '/#team' },
  { label: 'تماس', to: '/#contact' },
];

export default function Header({ transparent = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('nav-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('nav-open');
    };
  }, [open]);

  const solid = !transparent || scrolled || open;

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/' && !location.hash;
    if (to === '/properties') return location.pathname.startsWith('/properties');
    if (location.pathname === '/' && to.startsWith('/#')) {
      return location.hash === to.slice(1);
    }
    return false;
  };

  return (
    <header className={`header ${solid ? 'header--solid' : 'header--transparent'} ${open ? 'header--open' : ''}`}>
      <div className="container header__inner">
        <Logo light={!solid} onClick={() => setOpen(false)} />

        <nav className={`nav ${open ? 'nav--open' : ''}`} id="primary-navigation" aria-label="منوی اصلی">
          <ul className="nav__list">
            {links.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`nav__link ${isActive(link.to) ? 'is-active' : ''}`}
                  aria-current={isActive(link.to) ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <a className="header__phone header__phone--mobile" href={site.phoneHref}>
            <PhoneIcon width={17} height={17} />
            {site.phone}
          </a>
        </nav>

        <a className="header__phone header__phone--desktop" href={site.phoneHref} aria-label={`تماس با ما: ${site.phone}`}>
          <PhoneIcon width={17} height={17} />
          <span>{site.phone}</span>
        </a>

        <button
          type="button"
          className={`hamburger ${open ? 'is-open' : ''}`}
          aria-label={open ? 'بستن منو' : 'باز کردن منو'}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
