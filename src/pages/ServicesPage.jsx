import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageHero from '../components/PageHero';
import ServicesCalculator from '../components/ServicesCalculator';
import ArtistsGroomSection from '../components/ArtistsGroomSection';
import LoyaltyMembership from '../components/LoyaltyMembership';

export default function ServicesPage({ selectedArtist, onChooseArtist, onBookGroom, onTokenBooked }) {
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
    </div>
  );
}
