import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { EventCard } from '../components/EventCard';
import { SeoHead } from '../components/SeoHead';
import { useScene } from '../context/SceneContext';
import { EVENT_CATEGORIES, INDIAN_CITIES } from '../data/seedData';

export function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { events, reviews } = useScene();

  const q = searchParams.get('q') || '';
  const city = searchParams.get('city') || 'All';
  const category = searchParams.get('category') || 'All';
  const price = searchParams.get('price') || 'all';
  const dateFilter = searchParams.get('date') || 'all';
  const eventType = searchParams.get('type') || 'All';
  const venue = searchParams.get('venue') || 'All';
  const sort = searchParams.get('sort') || 'trending';
  const status = searchParams.get('status') || 'all';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const uniqueEventTypes = useMemo(
    () => Array.from(new Set(events.map((e) => e.eventType))).sort(),
    [events]
  );

  const uniqueVenues = useMemo(
    () => Array.from(new Set(events.map((e) => e.venueName))).sort(),
    [events]
  );

  const statusCounts = useMemo(
    () => ({
      all: events.length,
      available: events.filter((e) => !e.isSoldOut).length,
      soldOut: events.filter((e) => Boolean(e.isSoldOut)).length,
    }),
    [events]
  );

  const ratingByEvent = useMemo(() => {
    const scores: Record<string, { sum: number; count: number }> = {};
    for (const r of reviews) {
      if (!scores[r.eventId]) scores[r.eventId] = { sum: 0, count: 0 };
      scores[r.eventId].sum += r.overallRating;
      scores[r.eventId].count += 1;
    }
    const avg: Record<string, number> = {};
    for (const [id, data] of Object.entries(scores)) {
      avg[id] = data.sum / data.count;
    }
    return avg;
  }, [reviews]);

  const filteredEvents = useMemo(() => {
    const queryLower = q.trim().toLowerCase();
    const now = new Date();

    const list = events.filter((ev) => {
      if (status === 'available' && ev.isSoldOut) return false;
      if (status === 'sold-out' && !ev.isSoldOut) return false;

      if (queryLower) {
        const hay = [
          ev.title,
          ev.venueName,
          ev.city,
          ev.category,
          ev.eventType,
          ...ev.artists,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(queryLower)) return false;
      }

      if (city !== 'All' && ev.city !== city) return false;
      if (category !== 'All' && ev.category !== category) return false;
      if (eventType !== 'All' && ev.eventType !== eventType) return false;
      if (venue !== 'All' && ev.venueName !== venue) return false;

      if (price === 'free' && !ev.isFree) return false;
      if (price === 'under2500' && (ev.isFree || ev.priceMin > 2500)) return false;
      if (price === '2500to6000' && (ev.priceMin < 2500 || ev.priceMin > 6000)) return false;
      if (price === 'premium' && ev.priceMin < 6000) return false;

      if (dateFilter !== 'all') {
        const evDate = new Date(ev.date + 'T00:00:00');
        const diffDays = (evDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        if (dateFilter === 'weekend' && (diffDays < -1 || diffDays > 10)) return false;
        if (dateFilter === 'month' && (diffDays < -1 || diffDays > 35)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === 'date') return a.date.localeCompare(b.date);
      if (sort === 'popularity') return b.savedCount - a.savedCount;
      if (sort === 'rating') return (ratingByEvent[b.id] || 0) - (ratingByEvent[a.id] || 0);
      return (
        Number(b.isTrending) - Number(a.isTrending) ||
        Number(b.isFeatured) - Number(a.isFeatured) ||
        b.viewCount - a.viewCount
      );
    });
  }, [events, q, city, category, price, dateFilter, eventType, venue, sort, status, ratingByEvent]);

  const activeFilterCount = [
    q,
    city !== 'All' ? city : '',
    category !== 'All' ? category : '',
    price !== 'all' ? price : '',
    dateFilter !== 'all' ? dateFilter : '',
    eventType !== 'All' ? eventType : '',
    venue !== 'All' ? venue : '',
    status !== 'all' ? status : '',
  ].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <SeoHead
        title="Discover Concerts, Festivals & Live Events in India | GIG GRID"
        description="Filter upcoming Indian concerts, music festivals, techno nights, house shows, pop tours, and sold-out dates by city, ticket availability, and attendee ratings."
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
            Event Discovery
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
            Explore Live Culture Across India
          </h1>
        </div>
        <p className="text-xs text-zinc-400 font-mono-tabular">
          Showing {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
        </p>
      </div>

      {/* Inventory Status Tabs */}
      <div
        role="tablist"
        aria-label="Ticket availability filter"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar"
      >
        {[
          { id: 'all', label: `All Shows (${statusCounts.all})`, accent: 'lime' },
          { id: 'available', label: `Tickets Available (${statusCounts.available})`, accent: 'lime' },
          { id: 'sold-out', label: `Sold Out Shows (${statusCounts.soldOut})`, accent: 'red' },
        ].map((tab) => {
          const active = status === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => updateParam('status', tab.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? tab.accent === 'red'
                    ? 'bg-red-500/20 text-red-300 border-red-500/50'
                    : 'bg-[#C6FF00] text-black border-[#C6FF00]'
                  : 'bg-[#111114] text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Interactive Filters Bar */}
      <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => updateParam('q', e.target.value)}
              placeholder="Search artist, festival, venue, city..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#C6FF00]"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by city"
              value={city}
              onChange={(e) => updateParam('city', e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#C6FF00]"
            >
              <option value="All">All Cities</option>
              {INDIAN_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by date"
              value={dateFilter}
              onChange={(e) => updateParam('date', e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#C6FF00]"
            >
              <option value="all">Any Date</option>
              <option value="weekend">This Weekend / Next 10 Days</option>
              <option value="month">This Month</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Sort events"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#C6FF00]"
            >
              <option value="trending">Sort: Trending</option>
              <option value="date">Sort: Upcoming Date</option>
              <option value="popularity">Sort: Popularity</option>
              <option value="rating">Sort: Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Secondary Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => updateParam('category', e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-[#C6FF00]"
          >
            <option value="All">All Categories</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by price"
            value={price}
            onChange={(e) => updateParam('price', e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-[#C6FF00]"
          >
            <option value="all">Any Ticket Price</option>
            <option value="free">Free Entry</option>
            <option value="under2500">Under ₹2,500</option>
            <option value="2500to6000">₹2,500 – ₹6,000</option>
            <option value="premium">₹6,000+</option>
          </select>

          <select
            aria-label="Filter by event type"
            value={eventType}
            onChange={(e) => updateParam('type', e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-[#C6FF00]"
          >
            <option value="All">All Event Types</option>
            {uniqueEventTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by venue"
              value={venue}
              onChange={(e) => updateParam('venue', e.target.value)}
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-[#C6FF00]"
            >
              <option value="All">All Venues</option>
              {uniqueVenues.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                title="Reset all filters"
                className="p-2 text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 rounded-lg cursor-pointer shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredEvents.length === 0 ? (
        <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-10 text-center space-y-4">
          <Filter className="w-8 h-8 text-zinc-600 mx-auto" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-white">
              No events match these filters
            </h2>
            <p className="text-xs text-zinc-400">
              Try widening your city, category, or price range to discover more shows across India.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredEvents.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>
      )}
    </div>
  );
}
