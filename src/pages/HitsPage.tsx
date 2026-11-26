import React, { useMemo } from 'react';
import { Disc3 } from 'lucide-react';
import { ArtistHitsSection } from '../components/ArtistHitsSection';
import { EventCard } from '../components/EventCard';
import { SeoHead } from '../components/SeoHead';
import { useScene } from '../context/SceneContext';

export function HitsPage() {
  const { events } = useScene();

  const tourHighlights = useMemo(
    () =>
      events
        .filter((e) =>
          [
            'evt-rolling-loud-mumbai-2026',
            'evt-fred-again-delhi-2026',
            'evt-the-fold-boris-delhi-2026',
            'evt-sunburn-closing-hugel-mumbai-2026',
            'evt-isf-gurugram-2026',
            'evt-sunburn-mumbai-2026',
            'evt-foo-fighters-mumbai-2027',
            'evt-gorillaz-mumbai-2027',
            'evt-johnnie-and-co-charlie-puth-mumbai-2027',
            'evt-martin-garrix-delhi-2027',
            'evt-alan-walker-mumbai-2027',
            'evt-diljit-mumbai-2026',
          ].includes(e.id)
        )
        .slice(0, 8),
    [events]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
      <SeoHead
        title="Touring Artists' Biggest Hits | GIG GRID"
        description="Stream 30-second audio previews and pre-show playlists from artists touring India: Rolling Loud India, Fred again.., Martin Garrix, Alan Walker, Boris Brejcha, HUGEL, Foo Fighters, Gorillaz & Sunburn."
      />

      <header className="space-y-2 border-b border-zinc-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00] flex items-center gap-1.5">
          <Disc3 className="w-3.5 h-3.5" />
          <span>GIG GRID Soundcheck</span>
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Touring Artists&rsquo; Biggest Hits
        </h1>
        <p className="text-sm text-zinc-400 max-w-2xl">
          Preview the top tracks before you buy tickets or head to the gate—covering Rolling Loud
          India, Fred again.., Boris Brejcha, Martin Garrix, Alan Walker, HUGEL, Foo Fighters,
          Gorillaz, and Sunburn Mumbai.
        </p>
      </header>

      <ArtistHitsSection
        title="Pre-Show Listening Room"
        subtitle="Tap Listen on any track for an instant 30-second audio preview or jump to Spotify / YouTube Music."
      />

      {tourHighlights.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-zinc-800/80">
          <h2 className="font-display text-2xl font-bold text-white">
            Featured India Tours Playing These Hits
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {tourHighlights.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
