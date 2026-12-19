import { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import { MailIcon, PhoneIcon, PinIcon, SocialIcon } from './Icons.jsx';
import { fa, site } from '../data/properties.js';

const footerLinks = [
  { label: 'صفحه اصلی', to: '/' },
  { label: 'املاک', to: '/properties' },
  { label: 'درباره ما', to: '/#about' },
  { label: 'خدمات', to: '/#services' },
  { label: 'تیم', to: '/#team' },
  { label: 'تماس', to: '/#contact' },
];

const socials = [
  { name: 'instagram', label: 'اینستاگرام', href: 'https://www.instagram.com/' },
  { name: 'facebook', label: 'فیسبوک', href: 'https://www.facebook.com/' },
  { name: 'linkedin', label: 'لینکدین', href: 'https://www.linkedin.com/' },
  { name: 'x', label: 'ایکس', href: 'https://x.com/' },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null);

  const handleNewsletter = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus({ type: 'error', text: 'لطفاً یک نشانی ایمیل معتبر وارد کنید.' });
      return;
    }
    setStatus({ type: 'success', text: 'از عضویت شما سپاسگزاریم. منتظر مجموعه بعدی ما باشید.' });
    setEmail('');
  };

  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <Logo light />
            <p className="footer__about">
              املاک آریا با صداقت، رازداری و توجه به جزئیات، مردم را به خانه‌های استثنایی و سرمایه‌گذاری‌های هوشمند متصل می‌کند.
            </p>
            <ul className="footer__socials" aria-label="شبکه‌های اجتماعی">
              {socials.map((social) => (
                <li key={social.name}>
                  <a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`${site.name} در ${social.label}`}>
                    <SocialIcon name={social.name} width={18} height={18} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav className="footer__col" aria-label="پیوندهای پانویس">
            <h3 className="footer__heading">کاوش</h3>
            <ul className="footer__links">
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__col">
            <h3 className="footer__heading">تماس</h3>
            <ul className="footer__contact">
              <li>
                <PhoneIcon width={17} height={17} />
                <a href={site.phoneHref}>{site.phone}</a>
              </li>
              <li>
                <MailIcon width={17} height={17} />
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li>
                <PinIcon width={17} height={17} />
                <span>{site.address}</span>
              </li>
            </ul>
          </div>

          <div className="footer__col footer__newsletter">
            <h3 className="footer__heading">خبرنامه</h3>
            <p className="footer__note">هر ماه یک‌بار فهرست املاک جدید و تحلیل بازار را دریافت کنید.</p>
            <form className="newsletter" onSubmit={handleNewsletter} noValidate>
              <label className="sr-only" htmlFor="newsletter-email">
                نشانی ایمیل
              </label>
              <input
                id="newsletter-email"
                type="email"
                placeholder="نشانی ایمیل شما"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (status) setStatus(null);
                }}
                aria-invalid={status?.type === 'error'}
                aria-describedby={status ? 'newsletter-status' : undefined}
              />
              <button type="submit" aria-label="عضویت در خبرنامه">
                عضویت
              </button>
            </form>
            {status && (
              <p id="newsletter-status" className={`newsletter__status newsletter__status--${status.type}`} role="status">
                {status.text}
              </p>
            )}
          </div>
        </div>

        <div className="footer__bottom">
          <p>© {fa(new Date().getFullYear())} املاک آریا. همه حقوق محفوظ است.</p>
          <p>خانه‌های لوکس و سرمایه‌گذاری، با نمایشی شایسته.</p>
        </div>
      </div>
    </footer>
  );
}
