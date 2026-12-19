import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard.jsx';
import Reveal from '../components/Reveal.jsx';
import { CloseIcon } from '../components/Icons.jsx';
import { fa, locations, priceRanges, properties, propertyTypes } from '../data/properties.js';

const defaults = {
  q: '',
  location: 'همه مکان‌ها',
  type: 'همه انواع',
  price: 'any',
  beds: 'any',
  baths: 'any',
  sort: 'featured',
};

const sortOptions = [
  { value: 'featured', label: 'ویژه‌ترین‌ها' },
  { value: 'price-asc', label: 'قیمت: کم به زیاد' },
  { value: 'price-desc', label: 'قیمت: زیاد به کم' },
  { value: 'sqft-desc', label: 'بزرگ‌ترین‌ها' },
  { value: 'newest', label: 'جدیدترین ساخت' },
];

const countOptions = ['any', '3', '4', '5', '6'];

export default function Properties() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => {
    const result = { ...defaults };
    Object.keys(defaults).forEach((key) => {
      const value = searchParams.get(key);
      if (value !== null) result[key] = value;
    });
    return result;
  }, [searchParams]);

  const setFilter = (key, value) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value || value === defaults[key]) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );
  };

  const resetFilters = () => setSearchParams(new URLSearchParams(), { replace: true });

  const activeCount = Object.keys(defaults).filter((key) => key !== 'sort' && filters[key] !== defaults[key]).length;

  const results = useMemo(() => {
    const query = filters.q.trim().toLowerCase();
    const range = priceRanges.find((item) => item.value === filters.price) || priceRanges[0];
    const minBeds = filters.beds === 'any' ? 0 : Number(filters.beds);
    const minBaths = filters.baths === 'any' ? 0 : Number(filters.baths);

    const list = properties.filter((property) => {
      if (query) {
        const haystack = `${property.name} ${property.location} ${property.type} ${property.id}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (filters.location !== defaults.location && `${property.city}، ${property.region}` !== filters.location) return false;
      if (filters.type !== defaults.type && property.type !== filters.type) return false;
      if (range.value !== 'any' && (property.price < range.min || property.price >= range.max)) return false;
      if (property.beds < minBeds) return false;
      if (property.baths < minBaths) return false;
      return true;
    });

    switch (filters.sort) {
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price);
      case 'sqft-desc':
        return [...list].sort((a, b) => b.sqft - a.sqft);
      case 'newest':
        return [...list].sort((a, b) => b.year - a.year);
      default:
        return [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || b.price - a.price);
    }
  }, [filters]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow eyebrow--gold">مجموعه املاک</p>
          <h1 className="page-hero__title">نشانی بعدی خود را پیدا کنید</h1>
          <p className="page-hero__text">
            مجموعه‌ای منتخب از خانه‌های معماری‌محور، عمارت‌های خصوصی و اقامتگاه‌های سرمایه‌گذاری در بهترین موقعیت‌ها.
          </p>
        </div>
      </section>

      <section className="section properties-page" aria-label="جست‌وجو و نتایج املاک">
        <div className="container">
          <form className="filters" role="search" aria-label="فیلتر املاک" onSubmit={(event) => event.preventDefault()}>
            <div className="filters__search">
              <label htmlFor="filter-q">جست‌وجو</label>
              <div className="filters__search-field">
                <input
                  id="filter-q"
                  type="search"
                  placeholder="جست‌وجو بر اساس نام، مکان یا کد ملک…"
                  value={filters.q}
                  onChange={(event) => setFilter('q', event.target.value)}
                />
                {filters.q && (
                  <button type="button" className="filters__clear" onClick={() => setFilter('q', '')} aria-label="پاک کردن جست‌وجو">
                    <CloseIcon width={16} height={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="filters__row">
              <div className="field field--filter">
                <label htmlFor="filter-location">مکان</label>
                <select id="filter-location" value={filters.location} onChange={(event) => setFilter('location', event.target.value)}>
                  {locations.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field field--filter">
                <label htmlFor="filter-type">نوع ملک</label>
                <select id="filter-type" value={filters.type} onChange={(event) => setFilter('type', event.target.value)}>
                  {propertyTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field field--filter">
                <label htmlFor="filter-price">محدوده قیمت</label>
                <select id="filter-price" value={filters.price} onChange={(event) => setFilter('price', event.target.value)}>
                  {priceRanges.map((range) => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field field--filter">
                <label htmlFor="filter-beds">اتاق خواب</label>
                <select id="filter-beds" value={filters.beds} onChange={(event) => setFilter('beds', event.target.value)}>
                  {countOptions.map((value) => (
                    <option key={value} value={value}>
                      {value === 'any' ? 'همه' : `${fa(value)}+`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field field--filter">
                <label htmlFor="filter-baths">سرویس بهداشتی</label>
                <select id="filter-baths" value={filters.baths} onChange={(event) => setFilter('baths', event.target.value)}>
                  {countOptions.map((value) => (
                    <option key={value} value={value}>
                      {value === 'any' ? 'همه' : `${fa(value)}+`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field field--filter">
                <label htmlFor="filter-sort">مرتب‌سازی</label>
                <select id="filter-sort" value={filters.sort} onChange={(event) => setFilter('sort', event.target.value)}>
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </form>

          <div className="results-bar">
            <p className="results-bar__count" role="status" aria-live="polite">
              <strong>{fa(results.length)}</strong> ملک یافت شد{activeCount > 0 ? ' با فیلترهای شما' : ' در مجموعه فعلی'}
            </p>
            {activeCount > 0 && (
              <button type="button" className="link-button" onClick={resetFilters}>
                پاک کردن همه فیلترها
              </button>
            )}
          </div>

          {results.length > 0 ? (
            <div className="properties-grid">
              {results.map((property, index) => (
                <Reveal key={property.id} delay={Math.min(index, 3) * 60}>
                  <PropertyCard property={property} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2 className="empty-state__title">ملکی با جست‌وجوی شما مطابقت ندارد</h2>
              <p>محدوده قیمت را بازتر کنید یا یکی از فیلترها را بردارید تا خانه‌های بیشتری ببینید.</p>
              <button type="button" className="btn btn--primary" onClick={resetFilters}>
                بازنشانی فیلترها
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
