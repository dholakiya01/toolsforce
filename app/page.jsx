import Hero from '@/components/home/Hero';
import CategoriesGrid from '@/components/home/CategoriesGrid';
import PopularTools from '@/components/home/PopularTools';
import WhyChooseUs from '@/components/home/WhyChooseUs';

export default function HomePage() {
  return (
    <>
      <Hero />
      <PopularTools />
      <CategoriesGrid />
      <WhyChooseUs />
    </>
  );
}
