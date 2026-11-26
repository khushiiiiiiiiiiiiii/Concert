import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Clock, MapPin, Search, Trash2, X } from 'lucide-react';
import { useScene } from '../context/SceneContext';
import { EVENT_CATEGORIES, INDIAN_CITIES } from '../data/seedData';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

const POPULAR_SEARCHES = [
  'Rolling Loud',
  'Fred again..',
  'Martin Garrix',
  'Foo Fighters',
  'Gorillaz',
  'Boris Brejcha',
  'Charlie Puth',
  'Diljit Dosanjh',
];

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const navigate = useNavigate();
  const { events, venues, recentSearches, addRecentSearch, clearRecentSearches, setSelectedCity } =
    useScene();
  const [query, setQuery] = useState('');

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { events: [], venues: [], cities: [], genres: [] };

    return {
      events: events
        .filter(
          (e) =>
            e.title.toLowerCase().includes(q) ||
            e.artists.some((a) => a.toLowerCase().includes(q)) ||
            e.venueName.toLowerCase().includes(q) ||
            e.city.toLowerCase().includes(q) ||
            e.category.toLowerCase().includes(q)
        )
        .slice(0, 5),
      venues: venues
        .filter(
          (v) =>
            v.name.toLowerCase().includes(q) ||
            v.city.toLowerCase().includes(q) ||
            v.metroInfo.nearestStation.toLowerCase().includes(q)
        )
        .slice(0, 3),
      cities: INDIAN_CITIES.filter((c) => c.toLowerCase().includes(q)).slice(0, 3),
      genres: EVENT_CATEGORIES.filter((g) => g.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [query, events, venues]);

  if (!open) return null;

  const submitSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    addRecentSearch(clean);
    onClose();
    navigate(`/discover?q=${encodeURIComponent(clean)}`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-start justify-center pt-10 sm:pt-20 px-4">
      <div className="w-full max-w-2xl bg-[#111114] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch(query);
          }}
          className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-800"
        >
          <Search className="w-5 h-5 text-[#C6FF00] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search artist, concert, venue, metro station, or city..."
            className="w-full bg-transparent text-sm sm:text-base text-white placeholder-zinc-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-zinc-400 hover:text-white px-2 py-1 cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5 space-y-6">
          {query.trim() ? (
            <>
              {suggestions.events.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-zinc-400">Events & Artists</div>
                  <div className="divide-y divide-zinc-800/70">
                    {suggestions.events.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          addRecentSearch(ev.title);
                          onClose();
                          navigate(`/events/${ev.slug}`);
                        }}
                        className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-zinc-900/60 px-2 rounded-lg transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={ev.posterUrl}
                            alt={ev.title}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-lg object-cover shrink-0 bg-zinc-900"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-white truncate">
                              {ev.title}
                            </div>
                            <div className="text-xs text-zinc-400 truncate">
                              {ev.venueName} · {ev.city} · {ev.date}
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-zinc-500 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {suggestions.venues.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-zinc-400">Venues & Metro Guides</div>
                  <div className="space-y-1">
                    {suggestions.venues.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          addRecentSearch(v.name);
                          onClose();
                          navigate(`/venues/${v.slug}`);
                        }}
                        className="w-full py-2 px-2 flex items-center justify-between text-left hover:bg-zinc-900/60 rounded-lg transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="text-sm font-medium text-white">{v.name}</div>
                          <div className="text-xs text-zinc-400">
                            {v.city} · Nearest Metro: {v.metroInfo.nearestStation}
                          </div>
                        </div>
                        <MapPin className="w-4 h-4 text-[#C6FF00] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(suggestions.cities.length > 0 || suggestions.genres.length > 0) && (
                <div className="flex flex-wrap gap-2">
                  {suggestions.cities.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setSelectedCity(c);
                        onClose();
                        navigate(`/discover?city=${encodeURIComponent(c)}`);
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-200 hover:border-[#C6FF00] cursor-pointer"
                    >
                      City: {c}
                    </button>
                  ))}
                  {suggestions.genres.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate(`/discover?category=${encodeURIComponent(g)}`);
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-200 hover:border-[#C6FF00] cursor-pointer"
                    >
                      Genre: {g}
                    </button>
                  ))}
                </div>
              )}

              {suggestions.events.length === 0 &&
                suggestions.venues.length === 0 &&
                suggestions.cities.length === 0 &&
                suggestions.genres.length === 0 && (
                  <div className="py-6 text-center space-y-2">
                    <p className="text-sm text-zinc-400">No direct matches for &ldquo;{query}&rdquo;.</p>
                    <button
                      type="button"
                      onClick={() => submitSearch(query)}
                      className="px-4 py-2 text-xs font-semibold bg-[#C6FF00] text-black rounded-lg cursor-pointer"
                    >
                      Search all listings
                    </button>
                  </div>
                )}
            </>
          ) : (
            <>
              {recentSearches.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-400">Recent searches</span>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Clear</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => submitSearch(term)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-200 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 cursor-pointer"
                      >
                        <Clock className="w-3 h-3 text-zinc-500" />
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <div className="text-xs font-medium text-zinc-400">Popular across India</div>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => submitSearch(term)}
                      className="px-3 py-1.5 text-xs font-medium text-zinc-200 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-[#C6FF00] hover:text-white transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
