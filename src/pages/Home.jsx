import Hero from '../components/sections/Hero.jsx';
import FeaturedProperties from '../components/sections/FeaturedProperties.jsx';
import { About, Services, WhyHorizon, Team, CtaBanner } from '../components/sections/HomeSections.jsx';

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <FeaturedProperties />
      <Services />
      <WhyHorizon />
      <Team />
      <CtaBanner />
    </>
  );
}
