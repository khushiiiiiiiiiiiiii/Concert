import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2 } from 'lucide-react';
import { EventCard } from '../components/EventCard';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useScene } from '../context/SceneContext';

export function SavedPage() {
  const { firebaseUser, openAuthModal } = useAuth();
  const { events, savedEventIds, attending } = useScene();

  const savedEvents = useMemo(
    () => events.filter((e) => savedEventIds.includes(e.id)),
    [events, savedEventIds]
  );

  const goingEvents = useMemo(() => {
    if (!firebaseUser) return [];
    const myIds = new Set(
      attending.filter((a) => a.userId === firebaseUser.uid).map((a) => a.eventId)
    );
    return events.filter((e) => myIds.has(e.id));
  }, [events, attending, firebaseUser]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      <SeoHead
        title="Saved Events & My Lineup | GIG GRID"
        description="Manage your bookmarked concerts, festivals, and events you're attending across India."
      />

      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
          Personal Watchlist
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Saved & Attending
        </h1>
      </header>

      {!firebaseUser ? (
        <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-8 text-center space-y-4">
          <Bookmark className="w-8 h-8 text-[#C6FF00] mx-auto" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-white">
              Sign in to sync your saved events
            </h2>
            <p className="text-xs text-zinc-400">
              Bookmark concerts, mark sections you’re attending, and access metro guides offline on
              show night.
            </p>
          </div>
          <button
            type="button"
            onClick={openAuthModal}
            className="px-5 py-2.5 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      ) : (
        <>
          <section className="space-y-5">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-[#C6FF00]" />
              <span>Bookmarked Events ({savedEvents.length})</span>
            </h2>
            {savedEvents.length === 0 ? (
              <div className="bg-[#111114] border border-zinc-800 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <p className="text-sm text-zinc-400">
                  You haven’t bookmarked any concerts or festivals yet.
                </p>
                <Link
                  to="/discover"
                  className="px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg"
                >
                  Discover Events
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {savedEvents.map((ev) => (
                  <EventCard key={ev.id} event={ev} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-5">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Events You’re Going To ({goingEvents.length})</span>
            </h2>
            {goingEvents.length === 0 ? (
              <div className="bg-[#111114] border border-zinc-800 rounded-xl p-6 text-sm text-zinc-400">
                Tap “I’m Going” on any event page to let friends or solo meetups know your section.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {goingEvents.map((ev) => (
                  <EventCard key={ev.id} event={ev} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
