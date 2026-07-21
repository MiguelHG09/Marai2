import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import HeroSection from './sections/HeroSection';
import FeaturesSection from './sections/FeaturesSection';
import StatsSection from './sections/StatsSection';
import BenefitsSection from './sections/BenefitsSection';

// Marai — Landing Page Partners (Figma nodo 21:2)
export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <StatsSection />
        <BenefitsSection />
      </main>
      <Footer />
    </>
  );
}
