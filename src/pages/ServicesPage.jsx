import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageHero from '../components/PageHero';
import PageCta from '../components/PageCta';
import ServicesCalculator from '../components/ServicesCalculator';
import NailConfigurator from '../components/NailConfigurator';
import ArtistsGroomSection from '../components/ArtistsGroomSection';
import LoyaltyMembership from '../components/LoyaltyMembership';

export default function ServicesPage({ selectedArtist, onChooseArtist, onBookGroom, onBookNail, onTokenBooked }) {
  const navigate = useNavigate();

  return (
    <div>
      <PageHero
        eyebrow="Unisex Services & Rate Card"
        title="Transparent Pricing,"
        accentWord="Zero Surprises"
        subtitle="Calculate your exact hair, skin, makeup, or groom grooming total upfront and reserve your walk-in chair with a ₹199 token."
        image="/images/groom.jpg"
        imageCaption="Unisex Hair, Skin & Groom Studio"
        ctaLabel="Reserve Bridal Package"
        ctaTo="/book"
        stats={[
          { value: '₹199', label: 'Instant Slot Token' },
          { value: '4.4★', label: 'Client Satisfaction' },
        ]}
      />
      <ServicesCalculator onTokenBooked={onTokenBooked} />
      <section className="py-12 px-4 bg-[#F5F5F7] border-y border-[#111111]/8">
        <div className="max-w-5xl mx-auto">
          <NailConfigurator
            onBookNail={(nail) => {
              if (onBookNail) onBookNail(nail);
              navigate('/book');
            }}
          />
        </div>
      </section>
      <ArtistsGroomSection
        selectedArtist={selectedArtist}
        onChooseArtist={(name) => {
          onChooseArtist(name);
          navigate('/book');
        }}
        onBookGroom={(gp) => {
          onBookGroom(gp);
          navigate('/book');
        }}
        onBookPackage={() => navigate('/book')}
      />
      <LoyaltyMembership />
      <PageCta />
    </div>
  );
}
