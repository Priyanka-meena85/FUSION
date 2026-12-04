import React from 'react';
import PageHero from '../components/PageHero';
import PageCta from '../components/PageCta';
import GallerySection from '../components/GallerySection';
import ViralEducatorHub from '../components/ViralEducatorHub';

export default function GalleryPage() {
  return (
    <div>
      <PageHero
        eyebrow="Real Brides & Portfolio"
        title="Transformations From"
        accentWord="Our Mirrors"
        subtitle="Explore unretouched before-and-after bridal comparisons, bespoke French tip bridal nails, and real Ajmer & Jaipur wedding stories."
        image="/images/bride-pastel.jpg"
        imageCaption="Pastel Airbrush · Polki Glow"
        ctaLabel="Book Your Trial"
        ctaTo="/book"
        stats={[
          { value: '500+', label: 'Real Brides Styled' },
          { value: '100%', label: 'Daylight Calibrated' },
        ]}
      />
      <GallerySection />
      <ViralEducatorHub />
      <PageCta />
    </div>
  );
}
