import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Bell, Search, TicketX } from 'lucide-react';
import { EventCard } from '../components/EventCard';
import { SeoHead } from '../components/SeoHead';
import { useScene } from '../context/SceneContext';
import { INDIAN_CITIES } from '../data/seedData';

const SOLD_OUT_CATEGORIES = [
  'All',
  'Techno',
  'House',
  'Pop',
  'Concerts',
  'Electronic Music',
  'Festivals',
];

export function SoldOutPage() {
  const { events } = useScene();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');

  const soldOutEvents = useMemo(() => events.filter((ev) => Boolean(ev.isSoldOut)), [events]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return soldOutEvents
      .filter((ev) => {
        if (selectedCategory !== 'All' && ev.category !== selectedCategory) return false;
        if (selectedCity !== 'All' && ev.city !== selectedCity) return false;
        if (q) {
          const hay = [ev.title, ev.venueName, ev.city, ev.category, ...ev.artists]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [soldOutEvents, selectedCategory, selectedCity, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <SeoHead
        title="Sold Out Shows & Waitlist Drops Across India | GIG GRID"
        description="Track sold-out stadium tours, techno showcases, and afro-house headliners across India. Check official waitlist alerts, venue guides, and metro exits before attending."
      />

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
            <TicketX className="w-3.5 h-3.5" />
            <span>Primary Ticketing Exhausted</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Sold Out Shows Across India
          </h1>
          <p className="text-sm text-zinc-400 max-w-2xl">
            High-demand concerts and arena tours currently at capacity on primary portals. Check
            entry gates, metro exits, and tap Notify Me on any show for production-release ticket
            alerts.
          </p>
        </div>

        <Link
          to="/discover?status=available"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] transition-colors whitespace-nowrap self-start md:self-auto"
        >
          <span>Browse Tickets Available</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Resale & Waitlist Guidance */}
      <div className="bg-[#111114] border border-red-500/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <p className="text-white font-semibold">
              Waitlist & Secondary Ticket Safety Note
            </p>
            <p className="text-zinc-400 leading-relaxed">
              Promoters frequently release final production-hold passes 48–72 hours before doors.
              Only use official BookMyShow / District waitlists or verified face-value transfers,
              and avoid paying inflated prices for unverified screenshots.
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C6FF00] shrink-0">
          <Bell className="w-4 h-4" />
          <span>{soldOutEvents.length} shows tracked</span>
        </div>
      </div>

      {/* Filter Strip */}
      <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter sold-out artists, venues, or cities..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#C6FF00]"
            />
          </div>

          <select
            aria-label="Filter sold-out shows by city"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="sm:w-48 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#C6FF00]"
          >
            <option value="All">All Cities</option>
            {INDIAN_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {SOLD_OUT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-red-500/20 text-red-300 border-red-500/50 font-semibold'
                  : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-10 text-center space-y-3">
          <TicketX className="w-8 h-8 text-zinc-600 mx-auto" />
          <h2 className="font-display text-lg font-bold text-white">
            No sold-out shows match those filters
          </h2>
          <p className="text-xs text-zinc-400">
            Clear your search or switch back to all sold-out tours across India.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('All');
              setSelectedCity('All');
            }}
            className="px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] cursor-pointer"
          >
            Show All Sold Out Dates
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>
      )}
    </div>
  );
}
