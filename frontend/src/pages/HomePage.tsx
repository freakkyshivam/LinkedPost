import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/home/HeroSection';
import { FeaturesSection } from '../components/home/FeaturesSection';
import { HowItWorksSection } from '../components/home/HowItWorksSection';
import { CTASection } from '../components/home/CTASection';
import { HomeFooter } from '../components/home/HomeFooter';
import { FeatureShowcaseModal } from '../components/ui/FeatureShowcaseModal';

export function HomePage() {
  const [isShowcaseOpen, setIsShowcaseOpen] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem('lp_feature_showcase_dismissed');
    if (dismissed !== 'true') {
      setIsShowcaseOpen(true);
    }
  }, []);

  return (
    <div className="min-h-screen bg-bg-base overflow-hidden pt-16">
      <FeatureShowcaseModal
        open={isShowcaseOpen}
        onClose={() => setIsShowcaseOpen(false)}
      />
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <CTASection />
      <HomeFooter />
    </div>
  );
}
