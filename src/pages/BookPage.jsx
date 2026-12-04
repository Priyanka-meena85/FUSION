import React from 'react';
import PageHero from '../components/PageHero';
import BookingFlow from '../components/BookingFlow';
import ChatbotDemo from '../components/ChatbotDemo';

export default function BookPage({ preselectedLook, selectedArtist, onBookingSuccess }) {
  return (
    <div>
      <PageHero
        eyebrow="3-Click Reservation"
        title="Lock Your Wedding Date"
        accentWord="In Seconds"
        subtitle="Check live 12-month bridal availability, view transparent outstation travel charges, and secure your date with an instant 48-hour hold or advance payment."
        image="/images/mirror-bride.jpg"
        imageCaption="48-Hour Auto-Lock Guarantee"
        stats={[
          { value: '1 Free', label: 'Reschedule (D-7)' },
          { value: '₹0', label: 'Ajmer Local Travel' },
        ]}
      />
      <BookingFlow
        preselectedLook={preselectedLook}
        selectedArtist={selectedArtist}
        onBookingSuccess={onBookingSuccess}
      />
      <ChatbotDemo
        onJumpToBook={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onLeadSaved={onBookingSuccess}
      />
    </div>
  );
}
