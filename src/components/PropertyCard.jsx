import { Link } from 'react-router-dom';
import { HeartIcon, PinIcon } from './Icons.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';

// Reusable property card. Variant "wide" shows a larger editorial card.
export default function PropertyCard({ property, variant = 'default' }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(property.slug);

  return (
    <article className={`property-card ${variant === 'wide' ? 'property-card--wide' : ''}`}>
      <Link
        to={`/properties/${property.slug}`}
        className="property-card__link"
        aria-label={`${property.name}، ${property.location}، ${property.priceLabel}`}
      >
        <div className="property-card__media">
          <img src={property.image} alt={`${property.name} در ${property.location}`} loading="lazy" decoding="async" draggable="false" />
        </div>
        <div className="property-card__overlay">
          <span className="property-card__type">{property.type}</span>
          <h3 className="property-card__title">{property.name}</h3>
          <div className="property-card__meta">
            <span className="property-card__location">
              <PinIcon width={15} height={15} />
              {property.location}
            </span>
            <span className="property-card__price">{property.priceLabel}</span>
          </div>
        </div>
      </Link>
      <button
        type="button"
        className={`property-card__fav ${saved ? 'is-saved' : ''}`}
        aria-pressed={saved}
        aria-label={saved ? `حذف ${property.name} از علاقه‌مندی‌ها` : `افزودن ${property.name} به علاقه‌مندی‌ها`}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          toggleFavorite(property.slug);
        }}
      >
        <HeartIcon filled={saved} width={18} height={18} />
      </button>
    </article>
  );
}
