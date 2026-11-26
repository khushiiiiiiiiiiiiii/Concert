import React, { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useScene } from '../context/SceneContext';
import { INDIAN_CITIES } from '../data/seedData';

export function PromotePage() {
  const { firebaseUser, profile, openAuthModal } = useAuth();
  const { submitPromoterRequest } = useScene();

  const [organiserName, setOrganiserName] = useState(profile?.displayName || '');
  const [contactEmail, setContactEmail] = useState(profile?.email || '');
  const [eventName, setEventName] = useState('');
  const [city, setCity] = useState<string>('Delhi NCR');
  const [packageType, setPackageType] = useState<
    'Featured Placement' | 'Sponsored Card' | 'Verified Venue Audit' | 'Full Campaign'
  >('Featured Placement');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      openAuthModal();
      return;
    }
    setSubmitting(true);
    try {
      await submitPromoterRequest({
        organiserName,
        contactEmail,
        eventName,
        city,
        packageType,
        message,
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <SeoHead
        title="Promote Your Event or Verify a Venue on GIG GRID"
        description="Partner with GIG GRID to verify official stage layouts, metro guidance, and promote tours cleanly to India's live music audience."
      />

      <header className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Promoters, Venues & Brands</span>
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Help Attendees Arrive Prepared
        </h1>
        <p className="text-sm text-zinc-400 leading-relaxed">
          GIG GRID keeps ticketing on your preferred provider (BookMyShow, District, Skillbox) while
          giving fans verified entry gates, stage sightlines, and transparent discovery placements.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {[
          {
            title: 'Verified Venue & Stage Audit',
            desc: 'Publish official floorplan maps, gate directions, and hydration policies with an Officially Confirmed badge.',
          },
          {
            title: 'Featured City Discovery',
            desc: 'Cleanly labelled placement across city discovery feeds with click analytics to your external ticket link.',
          },
          {
            title: 'Festival Campaign Bundle',
            desc: 'Dedicated festival guide, interactive zone map, and pre-event commuter instructions.',
          },
        ].map((pkg) => (
          <div
            key={pkg.title}
            className="bg-[#111114] border border-zinc-800 rounded-xl p-5 space-y-2"
          >
            <h2 className="font-display text-sm font-bold text-white">{pkg.title}</h2>
            <p className="text-zinc-400 leading-relaxed">{pkg.desc}</p>
          </div>
        ))}
      </div>

      <section className="bg-[#111114] border border-zinc-800 rounded-2xl p-6 sm:p-8 max-w-2xl">
        {submitted ? (
          <div className="space-y-4 py-4">
            <CheckCircle2 className="w-8 h-8 text-[#C6FF00]" />
            <h2 className="font-display text-xl font-bold text-white">
              Promotion Request Received
            </h2>
            <p className="text-sm text-zinc-300">
              Your details for <span className="text-white font-semibold">{eventName}</span> have
              been logged for the GIG GRID curation team.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setEventName('');
                setMessage('');
              }}
              className="px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg cursor-pointer"
            >
              Submit Another Request
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="font-display text-xl font-bold text-white">
              Submit Event / Sponsorship Inquiry
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Organiser / Brand Name
                </label>
                <input
                  type="text"
                  required
                  value={organiserName}
                  onChange={(e) => setOrganiserName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Event or Tour Name
                </label>
                <input
                  type="text"
                  required
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white"
                >
                  {INDIAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Collaboration Type
              </label>
              <select
                value={packageType}
                onChange={(e) =>
                  setPackageType(
                    e.target.value as
                      | 'Featured Placement'
                      | 'Sponsored Card'
                      | 'Verified Venue Audit'
                      | 'Full Campaign'
                  )
                }
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white"
              >
                <option value="Featured Placement">Featured Placement</option>
                <option value="Sponsored Card">Sponsored Card</option>
                <option value="Verified Venue Audit">Verified Venue Audit</option>
                <option value="Full Campaign">Full Campaign</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Ticketing URL & Details
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share official ticket links, event dates, and whether you'd like to upload an official stage layout..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Sending...' : firebaseUser ? 'Submit Request' : 'Sign In & Submit'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
