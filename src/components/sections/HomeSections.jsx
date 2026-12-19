import { Link } from 'react-router-dom';
import Reveal from '../Reveal.jsx';
import { ArrowRightIcon, KeyIcon, ShieldIcon } from '../Icons.jsx';
import { useInquiry } from '../../context/InquiryContext.jsx';
import { services, stats, whyHorizon, team } from '../../data/properties.js';

export function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="container about__grid">
        <Reveal className="about__copy">
          <p className="eyebrow eyebrow--gold">درباره ما</p>
          <h2 className="section-title" id="about-title">
            ما که هستیم
          </h2>
          <p className="lead">
            در املاک آریا، ما مردم را به خانه‌های استثنایی و سرمایه‌گذاری‌های هوشمند متصل می‌کنیم. صداقت، شفافیت و رضایت
            مشتری در قلب هر کاری است که انجام می‌دهیم.
          </p>
          <Link to="/properties" className="btn btn--primary">
            بیشتر بدانید
            <ArrowRightIcon width={17} height={17} />
          </Link>
        </Reveal>

        <Reveal className="about__visual" delay={120}>
          <div className="about__image about__image--main">
            <img
              src="/images/about-main.jpg"
              alt="خانه لوکس مدرن سفید با بالکن‌های شیشه‌ای، درختان نخل و چمن‌کاری آراسته"
              loading="lazy"
              width="1248"
              height="832"
            />
          </div>
          <div className="about__image about__image--secondary" aria-hidden="true">
            <img src="/images/about-secondary.jpg" alt="" loading="lazy" width="880" height="1184" />
          </div>
          <Link to="/properties" className="about__arrow" aria-label="مشاهده املاک">
            <ArrowRightIcon width={20} height={20} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function Services() {
  return (
    <section className="section section--ivory services" id="services" aria-labelledby="services-title">
      <div className="container">
        <Reveal className="section-head section-head--left">
          <p className="eyebrow eyebrow--gold">خدمات ما</p>
          <h2 className="section-title" id="services-title">
            خدماتی متناسب با آمال شما
          </h2>
          <p className="section-head__text">
            از اولین بازدید تا راهبرد بلندمدت سرمایه‌گذاری، مشاوران ما در هر مرحله تخصصی آرام و مطمئن به شما ارائه می‌دهند.
          </p>
        </Reveal>

        <div className="services__grid">
          {services.map((service, index) => (
            <Reveal as="article" className="service" key={service.number} delay={index * 60}>
              <span className="service__number" aria-hidden="true">
                {service.number}
              </span>
              <h3 className="service__title">{service.title}</h3>
              <p className="service__text">{service.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhyHorizon() {
  return (
    <section className="section why" id="why" aria-labelledby="why-title">
      <div className="container why__grid">
        <Reveal className="why__visual">
          <img
            src="/images/gallery-living.jpg"
            alt="اتاق نشیمن لوکس با دیوارهای شیشه‌ای سرتاسری مشرف به استخر در غروب"
            loading="lazy"
            width="1392"
            height="752"
          />
          <div className="why__badge">
            <ShieldIcon width={22} height={22} />
            <span>
              اعتماد <strong>۸۵۰+</strong> مشتری
            </span>
          </div>
        </Reveal>

        <div className="why__content">
          <Reveal>
            <p className="eyebrow eyebrow--gold">چرا آریا را انتخاب کنید</p>
            <h2 className="section-title" id="why-title">
              استانداردی والاتر در املاک
            </h2>
          </Reveal>

          <ul className="why__list">
            {whyHorizon.map((item, index) => (
              <Reveal as="li" className="why__item" key={item.title} delay={index * 70}>
                <h3 className="why__item-title">{item.title}</h3>
                <p className="why__item-text">{item.text}</p>
              </Reveal>
            ))}
          </ul>

          <Reveal className="why__stats">
            {stats.map((stat) => (
              <div className="stat" key={stat.label}>
                <span className="stat__value">{stat.value}</span>
                <span className="stat__label">{stat.label}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Team() {
  return (
    <section className="section section--ivory team" id="team" aria-labelledby="team-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow eyebrow--gold">تیم ما</p>
          <h2 className="section-title" id="team-title">
            با تیم ما آشنا شوید
          </h2>
          <p className="section-head__text">مشاوران ارشد ما هر خیابان، سازنده و فرصت را در بازارهای هدف می‌شناسند.</p>
        </Reveal>

        <div className="team__grid">
          {team.map((member, index) => (
            <Reveal as="article" className="member" key={member.id} delay={index * 80}>
              <div className="member__photo">
                <img src={member.image} alt={`تصویر ${member.name}، ${member.role}`} loading="lazy" width="880" height="1184" />
                <div className="member__links">
                  <a href={`mailto:${member.email}`} aria-label={`ارسال ایمیل به ${member.name}`}>
                    ایمیل
                  </a>
                  <span aria-hidden="true">·</span>
                  <a href={member.phoneHref} aria-label={`تماس با ${member.name}`}>
                    تماس
                  </a>
                </div>
              </div>
              <h3 className="member__name">{member.name}</h3>
              <p className="member__role">{member.role}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaBanner() {
  const { openInquiry } = useInquiry();

  return (
    <section className="section cta" aria-labelledby="cta-title">
      <div className="container">
        <Reveal className="cta__panel">
          <div className="cta__icon" aria-hidden="true">
            <KeyIcon width={30} height={30} />
          </div>
          <div className="cta__copy">
            <h2 className="cta__title" id="cta-title">
              آماده‌اید ملک بی‌نقص خود را پیدا کنید؟
            </h2>
            <p className="cta__text">بگذارید متخصصان ما شما را به خانه یا سرمایه‌گذاری درست راهنمایی کنند.</p>
          </div>
          <button type="button" className="btn btn--primary cta__button" onClick={() => openInquiry({ type: 'contact' })}>
            با ما در تماس باشید
            <ArrowRightIcon width={17} height={17} />
          </button>
        </Reveal>
      </div>
    </section>
  );
}
