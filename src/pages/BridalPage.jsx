import React from 'react';
import { useNavigate } from 'react-router-dom';
import PageHero from '../components/PageHero';
import LookFinder from '../components/LookFinder';
import PreBridalQuiz from '../components/PreBridalQuiz';
import AiStudioMirror from '../components/AiStudioMirror';
import BridalJourney from '../components/BridalJourney';
import BrideSuiteExtra from '../components/BrideSuiteExtra';

export default function BridalPage({ onSelectLookForBooking, onJourneyUpdate }) {
  const navigate = useNavigate();

  const handleBookFromBridal = (lookData) => {
    onSelectLookForBooking(lookData);
    navigate('/book');
  };

  return (
    <div>
      <PageHero
        eyebrow="Bridal & Real-Time AI Studio"
        title="Craft Your"
        accentWord="Signature Bridal Look"
        subtitle="Test lehenga colours, jewellery pairings, HD vs. Airbrush finishes, and your live camera shade try-on before locking your wedding date."
        image="/images/bride-red.jpg"
        imageCaption="HD Royal Bridal · Kundan & Zardosi"
        ctaLabel="Lock Your Bridal Date"
        ctaTo="/book"
        stats={[
          { value: '16-Hr', label: 'Sweat-Proof Seal' },
          { value: 'D-7', label: 'Included Final Trial' },
        ]}
      />
      <LookFinder onBookLook={handleBookFromBridal} />
      <PreBridalQuiz onApplyQuiz={handleBookFromBridal} />
      <AiStudioMirror onApplyRecommendation={handleBookFromBridal} />
      <BridalJourney onJourneyUpdate={onJourneyUpdate} />
      <BrideSuiteExtra
        onBookNail={(nail) => handleBookFromBridal({ packageName: 'Party Makeup', price: nail.price })}
      />
    </div>
  );
}
