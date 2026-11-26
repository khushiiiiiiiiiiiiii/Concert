import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  Bookmark,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  MapPin,
  Share2,
  ShieldCheck,
  Star,
  Ticket,
  Train,
  Users,
} from 'lucide-react';
import { ArtistHitsSection } from '../components/ArtistHitsSection';
import { PhotoGallerySection } from '../components/PhotoGallerySection';
import { ReviewSection } from '../components/ReviewSection';
import { SeoHead } from '../components/SeoHead';
import { StageLayoutViewer } from '../components/StageLayoutViewer';
import { VenueMap } from '../components/VenueMap';
import { useAuth } from '../context/AuthContext';
import { useScene } from '../context/SceneContext';
import { TicketTier } from '../types/scene';

type DetailTab =
  | 'Overview'
  | 'Venue Guide'
  | 'Stage Layout'
  | 'Getting There'
  | 'Attendee Reviews'
  | 'Photos'
  | 'FAQ';

const TABS: DetailTab[] = [
  'Overview',
  'Venue Guide',
  'Stage Layout',
  'Getting There',
  'Attendee Reviews',
  'Photos',
  'FAQ',
];

export function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { firebaseUser } = useAuth();
  const {
    events,
    venues,
    reviews,
    photos,
    attending,
    savedEventIds,
    subscribedEventIds,
    toggleSaveEvent,
    toggleSubscribeEvent,
    toggleAttending,
    trackEventClick,
  } = useScene();

  const event = useMemo(
    () => events.find((e) => e.slug === slug || e.id === slug),
    [events, slug]
  );

  const matchedVenue = useMemo(
    () =>
      event
        ? venues.find((v) => v.id === event.venueId || v.name === event.venueName)
        : undefined,
    [venues, event]
  );

  const [activeTab, setActiveTab] = useState<DetailTab>('Overview');
  const [composerOpen, setComposerOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<TicketTier>('GA');
  const [shareFeedback, setShareFeedback] = useState(false);

  useEffect(() => {
    if (event) {
      trackEventClick(event.id, 'view');
    }
  }, [event?.id, trackEventClick]);

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">Event not found</h1>
        <p className="text-sm text-zinc-400">
          This listing may have moved or been archived. Explore upcoming shows across India.
        </p>
        <Link
          to="/discover"
          className="inline-block px-5 py-2.5 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg"
        >
          Back to Discover
        </Link>
      </div>
    );
  }

  const eventReviews = reviews.filter((r) => r.eventId === event.id);
  const eventPhotos = photos.filter((p) => p.eventId === event.id);
  const eventAttendees = attending.filter((a) => a.eventId === event.id);
  const isSaved = savedEventIds.includes(event.id);
  const isSubscribed = subscribedEventIds.includes(event.id);
  const isGoing = Boolean(
    firebaseUser && eventAttendees.some((a) => a.userId === firebaseUser.uid)
  );

  const avgRating =
    eventReviews.length > 0
      ? (
          eventReviews.reduce((acc, r) => acc + r.overallRating, 0) / eventReviews.length
        ).toFixed(1)
      : null;

  const formattedDate = new Date(event.date + 'T00:00:00').toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const externalTicketHref = (() => {
    if (!event.ticketUrl) return '#';
    if (!event.affiliateTag) return event.ticketUrl;
    const sep = event.ticketUrl.includes('?') ? '&' : '?';
    return `${event.ticketUrl}${sep}${event.affiliateTag}`;
  })();

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: event.title, url });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareFeedback(true);
      setTimeout(() => setShareFeedback(false), 2200);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const eventJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicEvent',
    name: event.title,
    startDate: event.date,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: event.venueName,
      address: {
        '@type': 'PostalAddress',
        addressLocality: event.city,
        addressCountry: 'IN',
        streetAddress: event.venueDetails.address,
      },
    },
    performer: event.artists.map((name) => ({ '@type': 'MusicGroup', name })),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: event.isFree ? 0 : event.priceMin,
      url: externalTicketHref,
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <SeoHead
        title={`${event.title} — Reviews, Metro Exit & Stage Guide | GIG GRID`}
        description={`Pre-show intelligence for ${event.title} at ${event.venueName}, ${event.city}. Check real attendee reviews, nearest metro, stage sightlines & entry rules.`}
        structuredData={eventJsonLd}
      />

      {/* Event Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-zinc-800 bg-[#111114]">
          <img
            src={event.posterUrl}
            alt={event.title}
            className="w-full aspect-[4/3] object-cover"
          />
        </div>

        <div className="lg:col-span-7 space-y-5">
          {/* Status / Verification Row */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold text-[#C6FF00] uppercase tracking-wider">
              {event.category}
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-zinc-300">{event.eventType}</span>
            <span className="text-zinc-600">·</span>
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                event.verificationStatus === 'Officially confirmed'
                  ? 'text-emerald-400'
                  : event.verificationStatus === 'Community reported'
                  ? 'text-sky-400'
                  : 'text-amber-400'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {event.verificationStatus}
            </span>
            {event.isSoldOut && (
              <>
                <span className="text-zinc-600">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-red-400">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Sold Out (Primary Ticketing Exhausted)
                </span>
              </>
            )}
            {event.isDemoData && (
              <>
                <span className="text-zinc-600">·</span>
                <span className="text-amber-300">Sample Listing Preview</span>
              </>
            )}
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              {event.title}
            </h1>
            <p className="text-sm sm:text-base text-zinc-300">
              Lineup: <span className="text-white font-medium">{event.artists.join(' · ')}</span>
            </p>
          </div>

          {event.isSoldOut && (
            <div className="bg-red-950/35 border border-red-500/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-red-200">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Primary tickets on {event.ticketProvider} are currently sold out. Turn on{' '}
                <strong className="text-white">Notify Me</strong> for potential production-hold
                drops or official waitlist openings—avoid unverified above-face-value resellers.
              </p>
            </div>
          )}

          {/* Core Key Facts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm bg-[#111114] border border-zinc-800 rounded-xl p-4">
            <div className="flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-[#C6FF00] shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-medium">{formattedDate}</p>
                <p className="text-xs text-zinc-400">
                  {event.time}
                  {event.endTime ? ` – ${event.endTime}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#C6FF00] shrink-0 mt-0.5" />
              <div>
                {matchedVenue ? (
                  <Link
                    to={`/venues/${matchedVenue.slug}`}
                    className="text-white font-medium hover:text-[#C6FF00] underline decoration-zinc-700"
                  >
                    {event.venueName}
                  </Link>
                ) : (
                  <p className="text-white font-medium">{event.venueName}</p>
                )}
                <p className="text-xs text-zinc-400">{event.city}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Ticket className="w-4 h-4 text-[#C6FF00] shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-medium font-mono-tabular">
                  {event.isFree
                    ? 'Free Entry'
                    : `₹${event.priceMin.toLocaleString('en-IN')} – ₹${event.priceMax.toLocaleString(
                        'en-IN'
                      )}`}
                  {event.isSoldOut && (
                    <span className="ml-2 text-red-400 font-semibold">(Sold Out)</span>
                  )}
                </p>
                <p className="text-xs text-zinc-400">Age: {event.ageRestriction}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Star className="w-4 h-4 text-[#C6FF00] fill-[#C6FF00] shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-medium font-mono-tabular">
                  {avgRating ? `${avgRating} / 5.0` : 'No ratings yet'}
                </p>
                <p className="text-xs text-zinc-400">
                  {eventReviews.length} {eventReviews.length === 1 ? 'review' : 'reviews'} ·{' '}
                  {eventPhotos.length} photos
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              {event.ticketUrl && (
                <a
                  href={externalTicketHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEventClick(event.id, 'ticket')}
                  className={
                    event.isSoldOut
                      ? 'inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-red-200 bg-red-950/50 border border-red-500/40 rounded-lg hover:bg-red-950/80 transition-colors whitespace-nowrap'
                      : 'inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] transition-colors whitespace-nowrap'
                  }
                >
                  <span>{event.isSoldOut ? 'Check Official Waitlist' : 'Book Tickets'}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}

              <button
                type="button"
                onClick={() => void toggleSaveEvent(event.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-zinc-900 text-[#C6FF00] border-[#C6FF00]'
                    : 'bg-[#111114] text-white border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save Event'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleSubscribeEvent(event.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isSubscribed
                    ? 'bg-[#C6FF00]/15 text-[#C6FF00] border-[#C6FF00]'
                    : event.isSoldOut
                    ? 'bg-[#C6FF00] text-black border-[#C6FF00] hover:bg-[#d8ff4d]'
                    : 'bg-[#111114] text-white border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <Bell className={`w-4 h-4 ${isSubscribed ? 'fill-current' : ''}`} />
                <span>
                  {isSubscribed
                    ? 'Alerts On'
                    : event.isSoldOut
                    ? 'Notify on Ticket Drops'
                    : 'Notify Me'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('Attendee Reviews');
                  setComposerOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-[#111114] border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors cursor-pointer"
              >
                <Star className="w-4 h-4 text-[#C6FF00]" />
                <span>Write Review</span>
              </button>

              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold text-zinc-300 bg-[#111114] border border-zinc-800 rounded-lg hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>{shareFeedback ? 'Link Copied' : 'Share'}</span>
              </button>
            </div>

            <p className="text-[11px] text-zinc-500">
              Ticket sales and seat inventory are handled externally by {event.ticketProvider}.
              GIG GRID provides independent attendee intelligence and venue preparation guides.
            </p>
          </div>
        </div>
      </section>

      {/* Sticky Section Tabs */}
      <nav
        aria-label="Event information tabs"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-zinc-800 pb-3"
      >
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === tab
                ? 'bg-[#C6FF00] text-black font-semibold'
                : 'bg-[#111114] text-zinc-300 border border-zinc-800 hover:text-white'
            }`}
          >
            {tab}
            {tab === 'Attendee Reviews' ? ` (${eventReviews.length})` : ''}
            {tab === 'Photos' ? ` (${eventPhotos.length})` : ''}
          </button>
        ))}
      </nav>

      {/* Tab Content */}
      <section className="min-h-[360px]">
        {activeTab === 'Overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-6 space-y-3">
                <h2 className="font-display text-xl font-bold text-white">About This Event</h2>
                <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>

              <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-6 space-y-4">
                <h3 className="font-display text-lg font-bold text-white">
                  Quick Pre-Show Snapshot
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-4 space-y-1">
                    <p className="text-zinc-400">Nearest Metro / Transit</p>
                    <p className="text-white font-semibold">{event.metroInfo.nearestStation}</p>
                    <p className="text-zinc-400">{event.metroInfo.walkingDistance}</p>
                  </div>
                  <div className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-4 space-y-1">
                    <p className="text-zinc-400">Gates & Entry</p>
                    <p className="text-white font-semibold">{event.venueDetails.openingHours}</p>
                    <p className="text-zinc-400">{event.venueDetails.entryGates}</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-6">
                <ArtistHitsSection
                  artistsFilter={event.artists}
                  compact
                  title="Soundcheck: Lineup Biggest Hits"
                  subtitle="Listen to 30-second previews from artists performing on this lineup."
                />
              </div>
            </div>

            {/* Who's Going Social Card */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#C6FF00]" />
                    <span>Attending ({eventAttendees.length})</span>
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Your ticket tier"
                    value={selectedTier}
                    onChange={(e) => setSelectedTier(e.target.value as TicketTier)}
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    <option value="GA">GA Section</option>
                    <option value="VIP">VIP Section</option>
                    <option value="Fanpit">Fanpit</option>
                    <option value="Seating">Seated</option>
                    <option value="Other">Other</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void toggleAttending(event.id, selectedTier)}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      isGoing
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-[#C6FF00] text-black hover:bg-[#d8ff4d]'
                    }`}
                  >
                    {isGoing ? "You're Going" : "I'm Going"}
                  </button>
                </div>

                {eventAttendees.length > 0 ? (
                  <ul className="space-y-2.5 pt-2 border-t border-zinc-800">
                    {eventAttendees.slice(0, 6).map((att) => (
                      <li
                        key={att.id}
                        className="flex items-center justify-between text-xs text-zinc-300"
                      >
                        <span className="font-medium text-white truncate">{att.displayName}</span>
                        <span className="text-[#C6FF00]">{att.ticketTier}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-zinc-500">
                    Mark yourself as going so friends or solo attendees can spot who’s in each
                    section.
                  </p>
                )}
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'Venue Guide' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  {event.venueName} — Venue Guide
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Verification: {event.venueDetails.detailsVerified}
                </p>
              </div>
              {matchedVenue && (
                <Link
                  to={`/venues/${matchedVenue.slug}`}
                  className="px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d]"
                >
                  Open Full Venue Hub
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              {[
                { label: 'Full Address', value: event.venueDetails.address, badge: event.venueDetails.addressVerified },
                { label: 'Opening Hours', value: event.venueDetails.openingHours },
                { label: 'Entry Gates', value: event.venueDetails.entryGates },
                { label: 'Food & Drinks', value: event.venueDetails.foodAndDrinks },
                { label: 'Washrooms', value: event.venueDetails.washrooms },
                { label: 'Water Stations', value: event.venueDetails.waterStations },
                { label: 'Accessibility', value: event.venueDetails.accessibility },
                { label: 'Emergency Exits', value: event.venueDetails.emergencyExits },
                { label: 'Nearby Cafes & Hangouts', value: event.venueDetails.nearbyCafes },
                { label: 'Nearby Hotels', value: event.venueDetails.nearbyHotels },
                { label: 'After-Event Transport', value: event.venueDetails.afterEventTransport },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-[#111114] border border-zinc-800 rounded-xl p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#C6FF00]">{item.label}</p>
                    {item.badge && (
                      <span className="text-[11px] text-zinc-400">{item.badge}</span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed">
                    {item.value || 'Not yet verified'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Stage Layout' && (
          <StageLayoutViewer
            stageLayout={event.stageLayout}
            reviews={eventReviews}
            photos={eventPhotos}
          />
        )}

        {activeTab === 'Getting There' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <VenueMap
                  venueName={event.venueName}
                  city={event.city}
                  address={event.venueDetails.address}
                  nearestStation={event.metroInfo.nearestStation}
                />
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="bg-[#111114] border border-zinc-800 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-[#C6FF00] text-xs font-semibold uppercase tracking-wider">
                    <Train className="w-4 h-4" />
                    <span>Metro & Rail Guide</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <p className="text-white font-semibold text-sm">
                      {event.metroInfo.nearestStation}
                    </p>
                    <p className="text-zinc-300">
                      <span className="text-zinc-500">Line:</span> {event.metroInfo.metroLine}
                    </p>
                    <p className="text-zinc-300">
                      <span className="text-zinc-500">Walk:</span> {event.metroInfo.walkingDistance}
                    </p>
                    <p className="text-zinc-300">
                      <span className="text-zinc-500">Recommended Exit:</span>{' '}
                      {event.metroInfo.recommendedExit}{' '}
                      <span className="text-zinc-500">({event.metroInfo.exitVerified})</span>
                    </p>
                    <p className="text-zinc-300 pt-1 border-t border-zinc-800">
                      <span className="text-zinc-500 block mb-0.5">
                        Last Train Note ({event.metroInfo.lastMetroVerified}):
                      </span>
                      {event.metroInfo.lastMetroInfo}
                    </p>
                  </div>
                </div>

                <div className="bg-[#111114] border border-zinc-800 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-[#C6FF00] text-xs font-semibold uppercase tracking-wider">
                    <Car className="w-4 h-4" />
                    <span>Cabs, Parking & Exit Strategy</span>
                  </div>
                  <div className="space-y-2 text-xs text-zinc-300">
                    <p>
                      <span className="text-zinc-500">Cab Drop-off:</span>{' '}
                      {event.metroInfo.cabDropoff}
                    </p>
                    <p>
                      <span className="text-zinc-500">Best Cab Pickup:</span>{' '}
                      {event.metroInfo.cabPickup}
                    </p>
                    <p>
                      <span className="text-zinc-500">Parking:</span>{' '}
                      {event.metroInfo.parkingAvailable} ({event.metroInfo.parkingPaid})
                    </p>
                    <p>
                      <span className="text-zinc-500">Traffic Notes:</span>{' '}
                      {event.metroInfo.trafficNotes}
                    </p>
                    <p className="pt-1 border-t border-zinc-800 text-zinc-200">
                      <span className="text-[#C6FF00] font-semibold block mb-0.5">
                        Solo & Safe Departure Strategy:
                      </span>
                      {event.metroInfo.departureStrategy}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Attendee Reviews' && (
          <div id="reviews">
            <ReviewSection
              eventId={event.id}
              eventTitle={event.title}
              externalComposerOpen={composerOpen}
              onCloseExternalComposer={() => setComposerOpen(false)}
            />
          </div>
        )}

        {activeTab === 'Photos' && (
          <PhotoGallerySection eventId={event.id} eventTitle={event.title} />
        )}

        {activeTab === 'FAQ' && (
          <div className="space-y-4 max-w-3xl">
            <h2 className="font-display text-2xl font-bold text-white">
              Frequently Asked Questions
            </h2>
            {event.faqs.length === 0 ? (
              <div className="bg-[#111114] border border-zinc-800 rounded-xl p-6 space-y-3">
                <p className="text-sm text-zinc-300">
                  No specific FAQs logged for this listing yet. Ask attendees in the GIG GRID
                  community!
                </p>
                <Link
                  to="/community"
                  className="inline-block px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg"
                >
                  Ask in Community
                </Link>
              </div>
            ) : (
              event.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="bg-[#111114] border border-zinc-800 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display font-semibold text-white text-sm flex items-start gap-2">
                      <HelpCircle className="w-4 h-4 text-[#C6FF00] shrink-0 mt-0.5" />
                      <span>{faq.question}</span>
                    </h3>
                    <span className="text-[11px] text-zinc-400 shrink-0">{faq.verification}</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed pl-6">{faq.answer}</p>
                </div>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
}
