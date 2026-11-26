import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Music2, Star } from 'lucide-react';
import { useScene } from '../context/SceneContext';
import { SceneEvent } from '../types/scene';

interface EventCardProps {
  event: SceneEvent;
}

export function EventCard({ event }: EventCardProps) {
  const { savedEventIds, toggleSaveEvent, reviews } = useScene();
  const [imgFailed, setImgFailed] = useState(false);

  const isSaved = savedEventIds.includes(event.id);
  const eventReviews = reviews.filter((r) => r.eventId === event.id);
  const avgRating =
    eventReviews.length > 0
      ? (
          eventReviews.reduce((acc, r) => acc + r.overallRating, 0) / eventReviews.length
        ).toFixed(1)
      : null;

  const formattedDate = new Date(event.date + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });

  return (
    <article className="group bg-[#111114] border border-zinc-800/80 rounded-xl overflow-hidden flex flex-col hover:border-zinc-700 transition-colors">
      <div className="relative aspect-[4/3] bg-zinc-900 overflow-hidden">
        <Link to={`/events/${event.slug}`} className="block w-full h-full">
          {!imgFailed && event.posterUrl ? (
            <img
              src={event.posterUrl}
              alt={event.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-950 to-black flex flex-col items-center justify-center p-4 text-center">
              <Music2 className="w-8 h-8 text-zinc-600 mb-2" />
              <span className="font-display text-sm font-semibold text-zinc-300">
                {event.title}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
        </Link>

        {/* Bookmark Action */}
        <button
          type="button"
          onClick={() => void toggleSaveEvent(event.id)}
          aria-label={isSaved ? 'Remove bookmark' : 'Save event'}
          className={`absolute top-3 right-3 w-10 h-10 rounded-lg flex items-center justify-center backdrop-blur-md border transition-colors cursor-pointer ${
            isSaved
              ? 'bg-[#C6FF00] text-black border-[#C6FF00]'
              : 'bg-black/60 text-white border-white/15 hover:bg-black/85'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom-left subtle unboxed image caption for Sold Out / Sponsored / Trending */}
        {(event.isSoldOut || event.isSponsored || event.isTrending) && (
          <div className="absolute bottom-3 left-3 text-xs font-semibold tracking-tight text-white/95">
            {event.isSoldOut ? (
              <span className="text-red-400">Sold Out</span>
            ) : event.isSponsored ? (
              <span className="text-[#C6FF00]">Sponsored</span>
            ) : (
              <span className="text-[#C6FF00]">Trending in {event.city}</span>
            )}
          </div>
        )}
      </div>

      <Link to={`/events/${event.slug}`} className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {/* Unboxed clean metadata line (zero-pill discipline) */}
          <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono-tabular">
            <span className="text-zinc-200 font-medium">{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{event.city}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{event.category}</span>
          </div>

          <h3 className="font-display text-lg font-bold text-white leading-snug group-hover:text-[#C6FF00] transition-colors line-clamp-2">
            {event.title}
          </h3>

          <p className="text-xs text-zinc-400 line-clamp-1">
            {event.artists.join(' · ')}
          </p>
        </div>

        <div className="pt-3 border-t border-zinc-800/70 flex items-center justify-between gap-2 text-xs">
          <span className="text-zinc-400 truncate">{event.venueName}</span>
          <div className="flex items-center gap-3 shrink-0 font-mono-tabular">
            {avgRating && (
              <span className="flex items-center gap-1 text-zinc-200">
                <Star className="w-3.5 h-3.5 text-[#C6FF00] fill-[#C6FF00]" />
                {avgRating}
              </span>
            )}
            {event.isSoldOut ? (
              <span className="font-semibold text-red-400">Sold Out</span>
            ) : (
              <span className="font-semibold text-white">
                {event.isFree ? 'Free' : `₹${event.priceMin.toLocaleString('en-IN')}+`}
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
