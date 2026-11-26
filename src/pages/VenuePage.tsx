import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Car, MapPin, ShieldCheck, Train } from 'lucide-react';
import { EventCard } from '../components/EventCard';
import { SeoHead } from '../components/SeoHead';
import { StageLayoutViewer } from '../components/StageLayoutViewer';
import { VenueMap } from '../components/VenueMap';
import { useScene } from '../context/SceneContext';

export function VenuePage() {
  const { slug } = useParams<{ slug: string }>();
  const { venues, events, reviews, photos } = useScene();

  const venue = useMemo(
    () => venues.find((v) => v.slug === slug || v.id === slug),
    [venues, slug]
  );

  const venueEvents = useMemo(
    () =>
      venue
        ? events.filter((e) => e.venueId === venue.id || e.venueName === venue.name)
        : [],
    [events, venue]
  );

  const venueReviews = useMemo(() => {
    const ids = new Set(venueEvents.map((e) => e.id));
    return reviews.filter((r) => ids.has(r.eventId));
  }, [reviews, venueEvents]);

  const venuePhotos = useMemo(() => {
    const ids = new Set(venueEvents.map((e) => e.id));
    return photos.filter((p) => ids.has(p.eventId));
  }, [photos, venueEvents]);

  if (!venue) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">Venue guide not found</h1>
        <Link
          to="/discover"
          className="inline-block px-5 py-2.5 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg"
        >
          Explore Events
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <SeoHead
        title={`${venue.name}, ${venue.city} — Metro Exits, Stage Map & Venue Guide | GIG GRID`}
        description={`Complete concert & festival attendee guide for ${venue.name} in ${venue.city}: nearest metro station, exit gate, parking, water stations, and stage layout.`}
      />

      {/* Venue Header */}
      <header className="space-y-3 border-b border-zinc-800 pb-6">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="text-[#C6FF00] font-semibold uppercase tracking-wider">
            Venue & Transit Hub
          </span>
          <span className="text-zinc-600">·</span>
          <span className="text-zinc-300">{venue.city}</span>
          <span className="text-zinc-600">·</span>
          <span className="inline-flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            {venue.verificationStatus}
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          {venue.name}
        </h1>
        <p className="text-sm text-zinc-400 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#C6FF00] shrink-0" />
          <span>
            {venue.address} · Capacity: {venue.capacity}
          </span>
        </p>
      </header>

      {/* Interactive Map + Metro Logistics */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <VenueMap
            venueName={venue.name}
            city={venue.city}
            address={venue.address}
            nearestStation={venue.metroInfo.nearestStation}
          />
        </div>
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#111114] border border-zinc-800 rounded-xl p-5 space-y-2.5 text-xs">
            <p className="font-semibold text-[#C6FF00] uppercase tracking-wider flex items-center gap-2">
              <Train className="w-4 h-4" />
              <span>Nearest Metro & Walking Route</span>
            </p>
            <p className="text-white font-semibold text-sm">{venue.metroInfo.nearestStation}</p>
            <p className="text-zinc-300">{venue.metroInfo.metroLine}</p>
            <p className="text-zinc-300">Walk: {venue.metroInfo.walkingDistance}</p>
            <p className="text-zinc-300">
              Recommended Exit: {venue.metroInfo.recommendedExit} ({venue.metroInfo.exitVerified})
            </p>
            <p className="text-zinc-400 pt-2 border-t border-zinc-800">
              {venue.metroInfo.lastMetroInfo}
            </p>
          </div>

          <div className="bg-[#111114] border border-zinc-800 rounded-xl p-5 space-y-2.5 text-xs">
            <p className="font-semibold text-[#C6FF00] uppercase tracking-wider flex items-center gap-2">
              <Car className="w-4 h-4" />
              <span>Pickup, Parking & Exit Tips</span>
            </p>
            <p className="text-zinc-300">
              <span className="text-zinc-500">Cab Pickup:</span> {venue.metroInfo.cabPickup}
            </p>
            <p className="text-zinc-300">
              <span className="text-zinc-500">Parking:</span> {venue.metroInfo.parkingAvailable}
            </p>
            <p className="text-zinc-300">
              <span className="text-zinc-500">Congestion Tip:</span>{' '}
              {venue.metroInfo.exitCongestionTips}
            </p>
          </div>
        </div>
      </section>

      {/* Stage Layout */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">Standard Stage & Zone Layout</h2>
        <StageLayoutViewer
          stageLayout={venue.stageLayout}
          reviews={venueReviews}
          photos={venuePhotos}
        />
      </section>

      {/* Upcoming Events Here */}
      {venueEvents.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-white">
            Upcoming Events at {venue.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {venueEvents.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
