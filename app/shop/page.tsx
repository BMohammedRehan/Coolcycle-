import { ShopExperience } from '@/components/shop/ShopExperience';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata = {
  title: 'Shop Air Conditioners | CoolCycle',
  description: 'Explore curated air conditioners with expert-backed specifications and smart shopping tools.',
};

export default function ShopPage() {
  return (
    <main className="landing-page shop-page">
      <div className="ambient-grid" />
      <div className="cool-orb cool-orb-a" />
      <div className="cool-orb cool-orb-b" />
      <Navbar />
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <ShopExperience />
        <Footer />
      </div>
    </main>
  );
}
