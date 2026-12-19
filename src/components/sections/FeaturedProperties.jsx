import Reveal from '../Reveal.jsx';
import PropertyCarousel from '../PropertyCarousel.jsx';
import { properties } from '../../data/properties.js';

export default function FeaturedProperties() {
  const featured = properties.filter((property) => property.featured);

  return (
    <section className="section featured" id="featured" aria-labelledby="featured-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow eyebrow--gold">ویژه</p>
          <h2 className="section-title" id="featured-title">
            املاک ویژه
          </h2>
        </Reveal>
      </div>
      <Reveal className="featured__carousel" delay={100}>
        <PropertyCarousel properties={featured} label="املاک ویژه" />
      </Reveal>
    </section>
  );
}
