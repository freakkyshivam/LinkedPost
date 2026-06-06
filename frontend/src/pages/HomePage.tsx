import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/home/HeroSection';
import { FeaturesSection } from '../components/home/FeaturesSection';
import { HowItWorksSection } from '../components/home/HowItWorksSection';
import { CTASection } from '../components/home/CTASection';
import { HomeFooter } from '../components/home/HomeFooter';

export function HomePage() {
  return (
    <div className="min-h-screen bg-bg-base overflow-hidden pt-16">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CTASection />
      <HomeFooter />
    </div>
  );
}
