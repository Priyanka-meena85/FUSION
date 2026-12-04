import React from 'react';
import PageHero from '../components/PageHero';
import PageCta from '../components/PageCta';
import ReviewsReferral from '../components/ReviewsReferral';
import FestivalOffers from '../components/FestivalOffers';
import ViralEducatorHub from '../components/ViralEducatorHub';

export default function ReviewsPage() {
  return (
    <div>
      <PageHero
        eyebrow="Verified Reviews & Rewards"
        title="Trusted Across"
        accentWord="Ajmer & Jaipur"
        subtitle="Read verified reviews from brides and grooms, share your ZOVI500 referral reward, and unlock seasonal wedding offers."
        image="/images/engagement.jpg"
        imageCaption="4.4★ Google & JustDial Rated"
        ctaLabel="Claim ₹500 Off & Book"
        ctaTo="/book"
        stats={[
          { value: '4.4★', label: 'Google & JD Rating' },
          { value: '₹500', label: 'Referral Credit' },
        ]}
      />
      <ReviewsReferral />
      <FestivalOffers />
      <ViralEducatorHub />
      <PageCta />
    </div>
  );
}
