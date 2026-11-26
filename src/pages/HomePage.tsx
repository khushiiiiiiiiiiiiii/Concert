import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Disc3,
  MapPin,
  MessageSquare,
  Search,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { ArtistHitsSection } from '../components/ArtistHitsSection';
import { EventCard } from '../components/EventCard';
import { SeoHead } from '../components/SeoHead';
import { useScene } from '../context/SceneContext';
import { EVENT_CATEGORIES, IMAGES, INDIAN_CITIES } from '../data/seedData';
import { IndianCity } from '../types/scene';

export function HomePage() {
  const navigate = useNavigate();
  const {
    events,
    guides,
    reviews,
    photos,
    posts,
    selectedCity,
    setSelectedCity,
    addRecentSearch,
  } = useScene();

  const [heroQuery, setHeroQuery] = useState('');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    if (q) addRecentSearch(q);
    navigate(q ? `/discover?q=${encodeURIComponent(q)}` : '/discover');
  };

  const trendingEvents = useMemo(
    () =>
      [...events]
        .filter((e) => e.isTrending || e.isFeatured)
        .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.viewCount - a.viewCount)
        .slice(0, 4),
    [events]
  );

  const cityEvents = useMemo(() => {
    const exact = events.filter((e) => e.city === selectedCity);
    return exact.slice(0, 4);
  }, [events, selectedCity]);

  const popularMonthEvents = useMemo(
    () => [...events].sort((a, b) => b.savedCount - a.savedCount).slice(0, 8),
    [events]
  );

  const recentlyReviewed = useMemo(() => {
    return reviews.slice(0, 3).map((rev) => ({
      review: rev,
      event: events.find((e) => e.id === rev.eventId),
      photo:
        rev.photoUrls[0] ||
        photos.find((p) => p.eventId === rev.eventId)?.imageUrl ||
        events.find((e) => e.id === rev.eventId)?.posterUrl,
    }));
  }, [reviews, events, photos]);

  const quickFilters = [
    { label: 'This weekend', to: '/discover?date=weekend' },
    { label: 'Techno', to: '/discover?category=Techno' },
    { label: 'House', to: '/discover?category=House' },
    { label: 'Pop', to: '/discover?category=Pop' },
    { label: 'Festivals', to: '/discover?category=Festivals' },
    { label: 'Sold Out Shows', to: '/sold-out', isSoldOut: true },
    { label: 'Biggest Hits', to: '/hits', isMusic: true },
  ];

  return (
    <div>
      <SeoHead
        title="GIG GRID — Know the vibe before you go | Concerts & Festivals in India"
        description="Discover concerts, music festivals, techno nights, house shows, pop tours & cultural events across India. Read real attendee reviews, check metro exits, stage layouts, and venue guides."
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-800/80">
        <div className="absolute inset-0">
          <img
            src={IMAGES.raveHero}
            alt="Underground warehouse rave crowd in India under acid-lime and violet laser beams"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/65 to-[#09090B]/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/88 via-[#09090B]/45 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24 space-y-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6FF00]">
              Know the vibe before you go
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.06]">
              Find your next unforgettable night.
            </h1>
            <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
              Discover events. Know the vibe. Go prepared. Real attendee reviews, metro exit
              directions, stage sightlines, and honest venue intelligence across India.
            </p>
          </div>

          {/* Search & Quick Filters */}
          <div className="max-w-3xl space-y-4">
            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-[#111114]/95 border border-zinc-700/80 rounded-xl p-2 shadow-2xl backdrop-blur-md"
            >
              <div className="flex items-center gap-3 flex-1 px-2">
                <Search className="w-5 h-5 text-[#C6FF00] shrink-0" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search artist, event, city, venue…"
                  className="w-full bg-transparent py-2.5 text-sm sm:text-base text-white placeholder-zinc-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 text-sm font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Events
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              {quickFilters.map((qf) => (
                <Link
                  key={qf.label}
                  to={qf.to}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    qf.isMusic
                      ? 'text-[#C6FF00] bg-[#C6FF00]/10 border-[#C6FF00]/50 hover:bg-[#C6FF00] hover:text-black'
                      : qf.isSoldOut
                      ? 'text-red-300 bg-red-950/45 border-red-500/40 hover:border-red-400 hover:text-red-200'
                      : 'text-zinc-200 bg-black/60 border-zinc-700/80 hover:border-[#C6FF00] hover:text-[#C6FF00]'
                  }`}
                >
                  {qf.isMusic && <Disc3 className="w-3.5 h-3.5" />}
                  <span>{qf.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16 pt-12">
        {/* Trending Events */}
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00] flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Trending Across India</span>
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Trending Events
              </h2>
            </div>
            <Link
              to="/discover?sort=trending"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-[#C6FF00] whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {trendingEvents.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        </section>

        {/* Events Near You */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>Local Lineups</span>
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Events in {selectedCity}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {INDIAN_CITIES.map((city: IndianCity) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setSelectedCity(city)}
                  className={`px-3 py-1.5 text-xs rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCity === city
                      ? 'bg-[#C6FF00] text-black border-[#C6FF00] font-semibold'
                      : 'bg-[#111114] text-zinc-300 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          {cityEvents.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {cityEvents.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </div>
          ) : (
            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-white">
                  No verified listings added for {selectedCity} yet
                </h3>
                <p className="text-xs text-zinc-400">
                  Browse upcoming nationwide tours in Mumbai, Delhi NCR, Bangalore, and Goa or
                  submit a show for {selectedCity}.
                </p>
              </div>
              <Link
                to="/discover"
                className="px-4 py-2.5 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] whitespace-nowrap"
              >
                Browse All Cities
              </Link>
            </div>
          )}
        </section>

        {/* Touring Artists' Biggest Hits Audio Section */}
        <ArtistHitsSection />

        {/* Explore by Category */}
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#C6FF00]" />
                <span>Curated Formats</span>
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Explore by Category
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {EVENT_CATEGORIES.map((category) => {
              const count = events.filter((e) => e.category === category).length;
              return (
                <Link
                  key={category}
                  to={`/discover?category=${encodeURIComponent(category)}`}
                  className="group bg-[#111114] border border-zinc-800/80 hover:border-[#C6FF00]/70 rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
                >
                  <span className="font-display font-semibold text-sm text-white group-hover:text-[#C6FF00] transition-colors">
                    {category}
                  </span>
                  <span className="text-[11px] font-mono-tabular text-zinc-500">
                    {count} {count === 1 ? 'listing' : 'listings'}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Popular This Month (Horizontal Scroll) */}
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Most Saved & Bookmarked
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Popular This Month
              </h2>
            </div>
            <Link
              to="/discover?sort=popularity"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-[#C6FF00] whitespace-nowrap"
            >
              <span>Full calendar</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex gap-5 overflow-x-auto no-scrollbar pb-2">
            {popularMonthEvents.map((ev) => (
              <div key={ev.id} className="w-[280px] sm:w-[300px] shrink-0">
                <EventCard event={ev} />
              </div>
            ))}
          </div>
        </section>

        {/* Recently Reviewed */}
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                From Real Attendees
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Recently Reviewed
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recentlyReviewed.map(({ review, event, photo }) => (
              <Link
                key={review.id}
                to={event ? `/events/${event.slug}#reviews` : '/community'}
                className="group bg-[#111114] border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-colors flex flex-col"
              >
                {photo && (
                  <div className="h-44 overflow-hidden bg-zinc-900">
                    <img
                      src={photo}
                      alt={event?.title || 'Attendee photo'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#C6FF00] font-semibold">
                        {review.ticketCategory} · {review.reviewLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-tabular text-white font-semibold">
                        <Star className="w-3.5 h-3.5 text-[#C6FF00] fill-[#C6FF00]" />
                        {review.overallRating.toFixed(1)}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-white group-hover:text-[#C6FF00] transition-colors line-clamp-1">
                      {event?.title || 'Live Event'}
                    </h3>
                    <p className="text-xs text-zinc-300 line-clamp-3 leading-relaxed">
                      “{review.comment}”
                    </p>
                  </div>
                  <p className="text-[11px] text-zinc-500 pt-2 border-t border-zinc-800/80">
                    Reviewed by {review.authorName}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Event Guides */}
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#C6FF00]" />
                <span>Preparation & Field Notes</span>
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Event Guides
              </h2>
            </div>
            <Link
              to="/guides"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-[#C6FF00] whitespace-nowrap"
            >
              <span>All guides</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {guides.slice(0, 6).map((guide) => (
              <Link
                key={guide.id}
                to={`/guides/${guide.slug}`}
                className="group bg-[#111114] border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-colors flex flex-col"
              >
                <div className="h-40 overflow-hidden bg-zinc-900">
                  <img
                    src={guide.coverImage}
                    alt={guide.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <div className="space-y-1.5">
                    <div className="text-[11px] text-zinc-400 flex items-center gap-2">
                      <span className="text-[#C6FF00] font-semibold">{guide.category}</span>
                      <span>·</span>
                      <span>{guide.readTime}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-white group-hover:text-[#C6FF00] transition-colors">
                      {guide.title}
                    </h3>
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {guide.summary}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Community Section */}
        <section className="bg-[#111114] border border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00] flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Live Culture Community</span>
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                The crowd knows best.
              </h2>
              <p className="text-sm text-zinc-400 max-w-xl">
                Find solo-goer meetups, check real-time gate entry queues, and ask regulars about
                sound pockets or cab pickup spots.
              </p>
            </div>
            <Link
              to="/community"
              className="px-5 py-2.5 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] transition-colors whitespace-nowrap self-start md:self-auto"
            >
              Join the community
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {posts.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                to="/community"
                className="bg-[#09090B] border border-zinc-800/80 hover:border-zinc-700 rounded-xl p-4 space-y-2.5 transition-colors"
              >
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="text-[#C6FF00] font-semibold">{post.postType}</span>
                  <span>{post.city}</span>
                </div>
                <h3 className="font-display text-sm font-bold text-white line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">{post.body}</p>
                <p className="text-[11px] text-zinc-500">Posted by {post.authorName}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Non-intrusive Organiser / Brand Promotion Hook */}
        <section className="border border-zinc-800/80 bg-gradient-to-r from-[#111114] via-[#13131A] to-[#111114] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C6FF00]" />
              <span>For Promoters & Festivals</span>
            </p>
            <h3 className="font-display text-xl font-bold text-white">
              Verify your venue floorplan or feature an upcoming tour.
            </h3>
            <p className="text-xs text-zinc-400 max-w-xl">
              Submit official metro exit notes, verified stage maps, or sponsored discovery
              placements directly to India’s concert-going audience.
            </p>
          </div>
          <Link
            to="/promote"
            className="px-5 py-2.5 text-xs font-semibold text-white bg-zinc-900 border border-zinc-700 rounded-lg hover:border-[#C6FF00] hover:text-[#C6FF00] transition-colors whitespace-nowrap shrink-0"
          >
            Promote an Event
          </Link>
        </section>
      </div>
    </div>
  );
}
