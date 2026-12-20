import { useState, useEffect } from 'react';
import { Navbar } from '../../../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { FeaturesSection } from '../components/FeaturesSection';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { CTASection } from '../components/CTASection';
import { HomeFooter } from '../components/HomeFooter';
import { FeatureShowcaseModal } from '../components/FeatureShowcaseModal';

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
