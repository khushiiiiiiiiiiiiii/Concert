import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Disc3, ExternalLink, Pause, Play } from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { ArtistHitTrack, TOURING_ARTIST_HITS } from '../data/artistHits';

interface ArtistHitsSectionProps {
  artistsFilter?: string[];
  compact?: boolean;
  title?: string;
  subtitle?: string;
}

const GROUPS: Array<'All' | ArtistHitTrack['categoryGroup']> = [
  'All',
  'Fred again..',
  'Martin Garrix',
  'Alan Walker',
  'HUGEL',
  'Techno & House',
  'Sunburn & ISF',
  'Hip-Hop & Pop',
];

export function ArtistHitsSection({
  artistsFilter,
  compact = false,
  title = 'Listen to Touring Artists’ Biggest Hits',
  subtitle = 'Preview the anthems you’ll hear live across Fred again.., Martin Garrix, Alan Walker, HUGEL, Sunburn & ISF.',
}: ArtistHitsSectionProps) {
  const { currentTrack, isPlaying, playTrack } = useMusic();
  const [activeGroup, setActiveGroup] = useState<'All' | ArtistHitTrack['categoryGroup']>('All');

  const tracks = useMemo(() => {
    if (artistsFilter && artistsFilter.length > 0) {
      const lowerArtists = artistsFilter.map((a) => a.toLowerCase());
      const matched = TOURING_ARTIST_HITS.filter((t) =>
        lowerArtists.some(
          (name) =>
            name.includes(t.artist.toLowerCase()) ||
            t.artist.toLowerCase().includes(name)
        )
      );
      if (matched.length > 0) return matched;
    }

    if (activeGroup === 'All') return TOURING_ARTIST_HITS;
    return TOURING_ARTIST_HITS.filter((t) => t.categoryGroup === activeGroup);
  }, [artistsFilter, activeGroup]);

  return (
    <section id="sounds" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00] flex items-center gap-1.5">
            <Disc3 className="w-3.5 h-3.5" />
            <span>Pre-Show Soundtrack</span>
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl">{subtitle}</p>
        </div>
      </div>

      {!artistsFilter && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setActiveGroup(group)}
              className={`px-3.5 py-1.5 text-xs rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeGroup === group
                  ? 'bg-[#C6FF00] text-black border-[#C6FF00] font-semibold'
                  : 'bg-[#111114] text-zinc-300 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      )}

      <div
        className={`grid gap-3.5 ${
          compact
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {tracks.map((track) => {
          const isCurrent = currentTrack?.id === track.id;
          const activePlaying = isCurrent && isPlaying;

          return (
            <div
              key={track.id}
              className={`bg-[#111114] border rounded-xl p-3.5 flex items-center justify-between gap-3 transition-colors ${
                isCurrent ? 'border-[#C6FF00]/80 bg-[#151713]' : 'border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-zinc-800">
                  <img
                    src={track.coverImage}
                    alt={track.artist}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => void playTrack(track)}
                    aria-label={activePlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                    className="absolute inset-0 bg-black/50 hover:bg-black/35 flex items-center justify-center text-[#C6FF00] cursor-pointer"
                  >
                    {activePlaying ? (
                      <Pause className="w-5 h-5 fill-current" />
                    ) : (
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    )}
                  </button>
                </div>

                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => void playTrack(track)}
                    className="text-left block w-full cursor-pointer"
                  >
                    <p className="text-sm font-bold text-white truncate hover:text-[#C6FF00] transition-colors">
                      {track.title}
                    </p>
                  </button>
                  <p className="text-xs text-zinc-300 truncate">{track.artist}</p>
                  <Link
                    to={`/events/${track.eventSlug}`}
                    className="text-[11px] text-zinc-500 hover:text-[#C6FF00] truncate block"
                  >
                    {track.tourBadge}
                  </Link>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void playTrack(track)}
                  className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                    activePlaying
                      ? 'bg-[#C6FF00] text-black'
                      : 'bg-zinc-900 text-zinc-200 border border-zinc-800 hover:border-[#C6FF00]'
                  }`}
                >
                  {activePlaying ? 'Playing' : 'Listen'}
                </button>
                <a
                  href={track.spotifySearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] text-zinc-400 hover:text-emerald-400"
                >
                  <span>Spotify</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
