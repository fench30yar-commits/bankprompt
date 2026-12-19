import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import PropertyGallery from '../components/PropertyGallery.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import Reveal from '../components/Reveal.jsx';
import {
  AreaIcon,
  ArrowLeftIcon,
  BathIcon,
  BedIcon,
  CheckIcon,
  HeartIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  ShieldIcon,
} from '../components/Icons.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useInquiry } from '../context/InquiryContext.jsx';
import { fa, faNumber, properties, teamById } from '../data/properties.js';
import NotFound from './NotFound.jsx';

const DEFAULT_TITLE = 'املاک آریا | خانه‌های استثنایی و سرمایه‌گذاری هوشمند';

export default function PropertyDetail() {
  const { slug } = useParams();
  const property = properties.find((item) => item.slug === slug);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { openInquiry } = useInquiry();

  useEffect(() => {
    if (property) {
      document.title = `${property.name} — املاک آریا`;
    }
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [property]);

  const similar = useMemo(() => {
    if (!property) return [];
    const others = properties.filter((item) => item.id !== property.id);
    return [...others].sort((a, b) => Number(b.type === property.type) - Number(a.type === property.type)).slice(0, 3);
  }, [property]);

  if (!property) return <NotFound />;

  const agent = teamById[property.agentId];
  const saved = isFavorite(property.slug);

  return (
    <div className="detail-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="مسیر صفحه">
          <Link to="/properties" className="breadcrumb__back">
            <ArrowLeftIcon width={16} height={16} />
            همه املاک
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{property.name}</span>
        </nav>

        <div className="detail__gallery">
          <PropertyGallery images={property.gallery} title={property.name} />
        </div>

        <div className="detail__layout">
          <div className="detail__main">
            <div className="detail__heading">
              <div>
                <p className="eyebrow eyebrow--gold">
                  {property.type} · {property.status}
                </p>
                <h1 className="detail__title">{property.name}</h1>
                <p className="detail__location">
                  <PinIcon width={17} height={17} />
                  {property.location}
                </p>
              </div>
              <p className="detail__price">{property.priceLabel}</p>
            </div>

            <ul className="detail__facts" aria-label="ویژگی‌های کلیدی">
              <li>
                <BedIcon />
                <span>
                  <strong>{fa(property.beds)}</strong> اتاق خواب
                </span>
              </li>
              <li>
                <BathIcon />
                <span>
                  <strong>{fa(property.baths)}</strong> سرویس بهداشتی
                </span>
              </li>
              <li>
                <AreaIcon />
                <span>
                  <strong>{faNumber(property.sqft)}</strong> فوت مربع
                </span>
              </li>
              <li>
                <ShieldIcon />
                <span>
                  ساخت <strong>{fa(property.year)}</strong>
                </span>
              </li>
            </ul>

            <section className="detail__section" aria-labelledby="about-property">
              <h2 className="detail__section-title" id="about-property">
                درباره این اقامتگاه
              </h2>
              <p className="detail__description">{property.description}</p>
            </section>

            <div className="detail__columns">
              <section className="detail__section" aria-labelledby="key-features">
                <h2 className="detail__section-title" id="key-features">
                  ویژگی‌های کلیدی
                </h2>
                <ul className="feature-list">
                  {property.features.map((feature) => (
                    <li key={feature}>
                      <CheckIcon width={16} height={16} />
                      {feature}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="detail__section" aria-labelledby="amenities">
                <h2 className="detail__section-title" id="amenities">
                  امکانات
                </h2>
                <ul className="amenity-list">
                  {property.amenities.map((amenity) => (
                    <li key={amenity}>{amenity}</li>
                  ))}
                </ul>
              </section>
            </div>

            <dl className="detail__extra">
              <div>
                <dt>کد ملک</dt>
                <dd>{property.id}</dd>
              </div>
              <div>
                <dt>نوع ملک</dt>
                <dd>{property.type}</dd>
              </div>
              <div>
                <dt>مساحت زمین</dt>
                <dd>{property.lot}</dd>
              </div>
              <div>
                <dt>وضعیت</dt>
                <dd>{property.status}</dd>
              </div>
            </dl>
          </div>

          <aside className="detail__aside" aria-label="مشاور و درخواست">
            <div className="agent-card">
              <div className="agent-card__profile">
                <img src={agent.image} alt={`تصویر ${agent.name}`} width="72" height="72" loading="lazy" />
                <div>
                  <p className="agent-card__label">مشاور شما</p>
                  <h2 className="agent-card__name">{agent.name}</h2>
                  <p className="agent-card__role">{agent.role}</p>
                </div>
              </div>
              <ul className="agent-card__contact">
                <li>
                  <PhoneIcon width={16} height={16} />
                  <a href={agent.phoneHref}>{agent.phone}</a>
                </li>
                <li>
                  <MailIcon width={16} height={16} />
                  <a href={`mailto:${agent.email}`}>{agent.email}</a>
                </li>
              </ul>
              <div className="agent-card__actions">
                <button
                  type="button"
                  className="btn btn--primary btn--full"
                  onClick={() => openInquiry({ type: 'contact', property, agent })}
                >
                  تماس با مشاور
                </button>
                <button
                  type="button"
                  className="btn btn--outline btn--full"
                  onClick={() => openInquiry({ type: 'viewing', property, agent })}
                >
                  رزرو بازدید
                </button>
              </div>
              <button
                type="button"
                className={`favorite-toggle ${saved ? 'is-saved' : ''}`}
                aria-pressed={saved}
                onClick={() => toggleFavorite(property.slug)}
              >
                <HeartIcon filled={saved} width={18} height={18} />
                <span>{saved ? 'ذخیره‌شده در علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}</span>
              </button>
            </div>
          </aside>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="section section--ivory similar" aria-labelledby="similar-title">
          <div className="container">
            <Reveal className="section-head section-head--left">
              <p className="eyebrow eyebrow--gold">ادامه کاوش</p>
              <h2 className="section-title" id="similar-title">
                املاک مشابه
              </h2>
            </Reveal>
            <div className="properties-grid properties-grid--three">
              {similar.map((item, index) => (
                <Reveal key={item.id} delay={index * 70}>
                  <PropertyCard property={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="mobile-cta" role="region" aria-label="اقدامات ملک">
        <div className="mobile-cta__price">
          <span>{property.priceLabel}</span>
          <small>
            {fa(property.beds)} خواب · {fa(property.baths)} سرویس
          </small>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => openInquiry({ type: 'contact', property, agent })}>
          تماس با مشاور
        </button>
      </div>
    </div>
  );
}
