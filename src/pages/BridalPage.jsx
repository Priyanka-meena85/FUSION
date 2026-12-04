import React from 'react';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PageHero from '../components/PageHero';
import PageCta from '../components/PageCta';
import LookFinder from '../components/LookFinder';
import PreBridalQuiz from '../components/PreBridalQuiz';
import AiStudioMirror from '../components/AiStudioMirror';
import AiLookAdvisor from '../components/AiLookAdvisor';
import BridalJourney from '../components/BridalJourney';
import BrideSuiteExtra from '../components/BrideSuiteExtra';

export default function BridalPage({ onSelectLookForBooking, onJourneyUpdate }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const id = location.state?.scrollTo;
    if (!id) return undefined;
    const timer = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 250);
    return () => clearTimeout(timer);
  }, [location.state]);

  const handleBookFromBridal = (lookData) => {
    onSelectLookForBooking(lookData);
    navigate('/book');
  };

  return (
    <div>
      <PageHero
        eyebrow="Bridal & AI Look Studio"
        title="Craft Your"
        accentWord="Signature Bridal Look"
        subtitle="Upload a selfie and our AI Look Advisor measures your skin tone, matches it to your lehenga and jewellery, and recommends the exact shades, finish and package."
        image="/images/bride-red.jpg"
        imageCaption="HD Royal Bridal · Kundan & Zardosi"
        ctaLabel="Try the AI Look Advisor"
        onCtaClick={() => document.getElementById('ai-advisor')?.scrollIntoView({ behavior: 'smooth' })}
        stats={[
          { value: '16-Hr', label: 'Sweat-Proof Seal' },
          { value: 'D-7', label: 'Included Final Trial' },
        ]}
      />
      <AiLookAdvisor onBookLook={handleBookFromBridal} />
      <LookFinder onBookLook={handleBookFromBridal} />
      <PreBridalQuiz onApplyQuiz={handleBookFromBridal} />
      <AiStudioMirror onApplyRecommendation={handleBookFromBridal} />
      <BridalJourney onJourneyUpdate={onJourneyUpdate} />
      <BrideSuiteExtra
        onBookNail={(nail) => handleBookFromBridal({ packageName: 'Party Makeup', price: nail.price })}
      />
      <PageCta />
    </div>
  );
}
