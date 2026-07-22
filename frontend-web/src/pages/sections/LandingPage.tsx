import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import HeroSection from './HeroSection';
import FeaturesSection from './FeaturesSection';
import StatsSection from './StatsSection';
import BenefitsSection from './BenefitsSection';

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
