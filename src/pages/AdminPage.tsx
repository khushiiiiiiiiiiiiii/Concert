import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Database,
  Edit3,
  Flag,
  Plus,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useScene } from '../context/SceneContext';
import { EVENT_CATEGORIES, IMAGES, INDIAN_CITIES, SEED_VENUES } from '../data/seedData';
import { EventCategory, IndianCity, SceneEvent, VerificationStatus } from '../types/scene';
import { compressImageFile } from '../utils/imageCompression';

type AdminTab = 'analytics' | 'events' | 'moderation' | 'promoters';

function createBlankEvent(): SceneEvent {
  const id = `evt-custom-${Date.now()}`;
  return {
    id,
    slug: id,
    title: '',
    artists: [],
    date: '2026-12-26',
    time: '6:00 PM',
    endTime: '10:00 PM',
    venueId: SEED_VENUES[0].id,
    venueName: SEED_VENUES[0].name,
    city: 'Delhi NCR',
    category: 'Concerts',
    eventType: 'Live Concert',
    priceMin: 1499,
    priceMax: 5999,
    isFree: false,
    ageRestriction: '18+',
    description: '',
    posterUrl: IMAGES.festival,
    ticketUrl: 'https://in.bookmyshow.com',
    ticketProvider: 'BookMyShow (External)',
    affiliateTag: '',
    officialUrl: '',
    verificationStatus: 'Officially confirmed',
    isFeatured: false,
    isSponsored: false,
    isTrending: true,
    isSoldOut: false,
    isDemoData: false,
    stageLayout: SEED_VENUES[0].stageLayout,
    metroInfo: SEED_VENUES[0].metroInfo,
    venueDetails: SEED_VENUES[0].venueDetails,
    faqs: [],
    viewCount: 0,
    ticketClickCount: 0,
    savedCount: 0,
    createdBy: 'admin',
  };
}

export function AdminPage() {
  const { firebaseUser, isAdmin, openAuthModal } = useAuth();
  const {
    allEvents: events,
    reviews,
    photos,
    posts,
    reports,
    promoterRequests,
    saveEventAdmin,
    deleteEventAdmin,
    updateEventVerificationAdmin,
    seedDemoEventsToFirestore,
    resolveReportAdmin,
    deleteContentAdmin,
    updatePromoterStatusAdmin,
  } = useScene();

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [editingEvent, setEditingEvent] = useState<SceneEvent | null>(null);
  const [artistsText, setArtistsText] = useState('');
  const [savingEvent, setSavingEvent] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  const totals = useMemo(() => {
    return {
      views: events.reduce((s, e) => s + e.viewCount, 0),
      clicks: events.reduce((s, e) => s + e.ticketClickCount, 0),
      saves: events.reduce((s, e) => s + e.savedCount, 0),
      reviews: reviews.length,
      photos: photos.length,
      openReports: reports.filter((r) => r.status === 'open').length,
      pendingPromoters: promoterRequests.filter((p) => p.status === 'pending').length,
    };
  }, [events, reviews, photos, reports, promoterRequests]);

  if (!firebaseUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <Shield className="w-10 h-10 text-[#C6FF00] mx-auto" />
        <h1 className="font-display text-2xl font-bold text-white">Admin Sign-In Required</h1>
        <p className="text-sm text-zinc-400">
          Sign in with an authorised administrator Google account to manage events and moderation.
        </p>
        <button
          type="button"
          onClick={openAuthModal}
          className="px-6 py-3 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg cursor-pointer"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-3">
        <Shield className="w-10 h-10 text-red-400 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-white">Restricted Admin Area</h1>
        <p className="text-sm text-zinc-400">
          Your signed-in account ({firebaseUser.email}) does not have administrator privileges.
        </p>
      </div>
    );
  }

  const startNewEvent = () => {
    const blank = createBlankEvent();
    setEditingEvent(blank);
    setArtistsText('');
  };

  const startEditEvent = (ev: SceneEvent) => {
    setEditingEvent(ev);
    setArtistsText(ev.artists.join(', '));
  };

  const handleUploadPoster = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingEvent) return;
    const compressed = await compressImageFile(file, { maxDimension: 960, maxChars: 185000 });
    setEditingEvent({ ...editingEvent, posterUrl: compressed.dataUrl });
  };

  const handleUploadLayoutImg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingEvent) return;
    const compressed = await compressImageFile(file, { maxDimension: 960, maxChars: 185000 });
    setEditingEvent({
      ...editingEvent,
      stageLayout: { ...editingEvent.stageLayout, layoutImageUrl: compressed.dataUrl },
    });
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    setSavingEvent(true);
    try {
      const slug =
        editingEvent.slug.trim() ||
        editingEvent.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      await saveEventAdmin({
        ...editingEvent,
        slug,
        artists: artistsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setEditingEvent(null);
    } finally {
      setSavingEvent(false);
    }
  };

  const handleSeedSync = async () => {
    const count = await seedDemoEventsToFirestore();
    setSeedMessage(`Synced ${count} curated concerts & venues into Firestore.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <SeoHead
        title="Admin Console | GIG GRID"
        description="GIG GRID operations console for event publishing, venue verification, moderation, and organiser inquiries."
      />

      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C6FF00] flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            <span>Administrator Operations</span>
          </p>
          <h1 className="font-display text-3xl font-extrabold text-white mt-1">
            GIG GRID Control Center
          </h1>
        </div>

        <button
          type="button"
          onClick={() => void handleSeedSync()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-zinc-900 border border-zinc-700 rounded-lg hover:border-[#C6FF00] cursor-pointer"
        >
          <Database className="w-4 h-4 text-[#C6FF00]" />
          <span>Sync Catalog to Firestore</span>
        </button>
      </header>

      {seedMessage && (
        <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl px-4 py-3 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{seedMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        {[
          { id: 'analytics' as const, label: 'Analytics' },
          { id: 'events' as const, label: `Events (${events.length})` },
          { id: 'moderation' as const, label: `Moderation (${totals.openReports} open)` },
          { id: 'promoters' as const, label: `Promoter Leads (${totals.pendingPromoters} pending)` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-[#C6FF00] text-black'
                : 'bg-[#111114] text-zinc-300 border border-zinc-800 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Analytics */}
      {tab === 'analytics' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'Event Page Views', value: totals.views.toLocaleString('en-IN') },
            { label: 'Ticket Outbound Clicks', value: totals.clicks.toLocaleString('en-IN') },
            { label: 'Total Bookmarks', value: totals.saves.toLocaleString('en-IN') },
            { label: 'Attendee Reviews', value: totals.reviews.toLocaleString('en-IN') },
            { label: 'Crowd Photos', value: totals.photos.toLocaleString('en-IN') },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-[#111114] border border-zinc-800 rounded-xl p-5 space-y-2"
            >
              <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-[#C6FF00]" />
                <span>{stat.label}</span>
              </p>
              <p className="font-display text-2xl font-extrabold text-white font-mono-tabular">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Events Management */}
      {tab === 'events' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-xl font-bold text-white">Event Catalog</h2>
            <button
              type="button"
              onClick={startNewEvent}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Event</span>
            </button>
          </div>

          {editingEvent && (
            <form
              onSubmit={handleSaveEvent}
              className="bg-[#111114] border border-zinc-700 rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  {editingEvent.title ? `Editing: ${editingEvent.title}` : 'Create New Event'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-zinc-300 mb-1">Event Title</label>
                  <input
                    type="text"
                    required
                    value={editingEvent.title}
                    onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 mb-1">Artists (comma separated)</label>
                  <input
                    type="text"
                    value={artistsText}
                    onChange={(e) => setArtistsText(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 mb-1">City</label>
                  <select
                    value={editingEvent.city}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, city: e.target.value as IndianCity })
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  >
                    {INDIAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-300 mb-1">Venue Name</label>
                  <input
                    type="text"
                    required
                    value={editingEvent.venueName}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, venueName: e.target.value })
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 mb-1">Date (YYYY-MM-DD)</label>
                  <input
                    type="date"
                    required
                    value={editingEvent.date}
                    onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 mb-1">Start Time</label>
                  <input
                    type="text"
                    required
                    value={editingEvent.time}
                    onChange={(e) => setEditingEvent({ ...editingEvent, time: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 mb-1">Category</label>
                  <select
                    value={editingEvent.category}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        category: e.target.value as EventCategory,
                      })
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-300 mb-1">Starting Price (₹)</label>
                  <input
                    type="number"
                    value={editingEvent.priceMin}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, priceMin: Number(e.target.value) })
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 mb-1">Max Price (₹)</label>
                  <input
                    type="number"
                    value={editingEvent.priceMax}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, priceMax: Number(e.target.value) })
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 mb-1">External Ticket URL</label>
                  <input
                    type="url"
                    required
                    value={editingEvent.ticketUrl}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, ticketUrl: e.target.value })
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 mb-1">Ticketing Provider</label>
                  <input
                    type="text"
                    value={editingEvent.ticketProvider}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, ticketProvider: e.target.value })
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 mb-1">Verification Status</label>
                  <select
                    value={editingEvent.verificationStatus}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        verificationStatus: e.target.value as VerificationStatus,
                      })
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="Officially confirmed">Officially confirmed</option>
                    <option value="Community reported">Community reported</option>
                    <option value="Not verified">Not verified</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-300 mb-1">Nearest Metro Station</label>
                  <input
                    type="text"
                    value={editingEvent.metroInfo.nearestStation}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        metroInfo: { ...editingEvent.metroInfo, nearestStation: e.target.value },
                      })
                    }
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 mb-1">Upload Poster Image</label>
                  <label className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 cursor-pointer">
                    <Upload className="w-4 h-4 text-[#C6FF00]" />
                    <span>Choose compressed poster</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadPoster}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-zinc-300 mb-1">Upload Stage Map Image</label>
                  <label className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 cursor-pointer">
                    <Upload className="w-4 h-4 text-[#C6FF00]" />
                    <span>Upload floorplan image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadLayoutImg}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingEvent.description}
                  onChange={(e) =>
                    setEditingEvent({ ...editingEvent, description: e.target.value })
                  }
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex flex-wrap gap-5 text-xs text-zinc-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingEvent.isFeatured}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, isFeatured: e.target.checked })
                    }
                    className="accent-[#C6FF00]"
                  />
                  <span>Featured</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingEvent.isTrending}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, isTrending: e.target.checked })
                    }
                    className="accent-[#C6FF00]"
                  />
                  <span>Trending</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingEvent.isSoldOut)}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, isSoldOut: e.target.checked })
                    }
                    className="accent-red-500"
                  />
                  <span>Sold Out</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingEvent.isSponsored}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, isSponsored: e.target.checked })
                    }
                    className="accent-[#C6FF00]"
                  />
                  <span>Sponsored Label</span>
                </label>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="px-4 py-2 text-xs text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEvent}
                  className="px-5 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg cursor-pointer"
                >
                  {savingEvent ? 'Saving...' : 'Save Event'}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="bg-[#111114] border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <p className="font-display font-bold text-sm text-white flex flex-wrap items-center gap-2">
                    <span>{ev.title}</span>
                    {ev.isSoldOut && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-red-400">
                        Sold Out
                      </span>
                    )}
                    {ev.verificationStatus !== 'Officially confirmed' && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                        Hidden until confirmed
                      </span>
                    )}
                  </p>
                  <p className="text-zinc-400">
                    {ev.date} · {ev.city} · {ev.venueName} · {ev.ticketProvider}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Verification for ${ev.title}`}
                    value={ev.verificationStatus}
                    onChange={(e) =>
                      void updateEventVerificationAdmin(
                        ev.id,
                        e.target.value as VerificationStatus
                      )
                    }
                    className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-200"
                  >
                    <option value="Officially confirmed">Officially confirmed</option>
                    <option value="Community reported">Community reported</option>
                    <option value="Not verified">Not verified</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => startEditEvent(ev)}
                    className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-200 hover:border-[#C6FF00] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void deleteEventAdmin(ev.id)}
                    className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-red-400 hover:border-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Moderation Queue */}
      {tab === 'moderation' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Flag className="w-4 h-4 text-red-400" />
              <span>User Reports ({reports.length})</span>
            </h2>
            {reports.length === 0 ? (
              <p className="text-xs text-zinc-500">No reports in queue.</p>
            ) : (
              reports.map((rep) => (
                <div
                  key={rep.id}
                  className="bg-[#111114] border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <p className="text-white font-semibold">
                      [{rep.targetType}] {rep.reason}
                    </p>
                    <p className="text-zinc-400">Target ID: {rep.targetId}</p>
                    {rep.details && <p className="text-zinc-300">{rep.details}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={rep.status}
                      onChange={(e) =>
                        void resolveReportAdmin(
                          rep.id,
                          e.target.value as 'open' | 'reviewed' | 'resolved'
                        )
                      }
                      className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-200"
                    >
                      <option value="open">open</option>
                      <option value="reviewed">reviewed</option>
                      <option value="resolved">resolved</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-[#111114] border border-zinc-800 rounded-xl p-4 space-y-3">
              <h3 className="font-semibold text-xs text-[#C6FF00] uppercase">
                Reviews ({reviews.length})
              </h3>
              {reviews.slice(0, 6).map((r) => (
                <div key={r.id} className="text-xs border-b border-zinc-800 pb-2 flex justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">{r.authorName}</p>
                    <p className="text-zinc-400 line-clamp-2">{r.comment}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteContentAdmin('reviews', r.id)}
                    className="text-red-400 hover:text-red-300 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-[#111114] border border-zinc-800 rounded-xl p-4 space-y-3">
              <h3 className="font-semibold text-xs text-[#C6FF00] uppercase">
                Photos ({photos.length})
              </h3>
              {photos.slice(0, 6).map((p) => (
                <div key={p.id} className="text-xs border-b border-zinc-800 pb-2 flex justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">{p.authorName}</p>
                    <p className="text-zinc-400 truncate">{p.caption || p.category}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteContentAdmin('photos', p.id)}
                    className="text-red-400 hover:text-red-300 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-[#111114] border border-zinc-800 rounded-xl p-4 space-y-3">
              <h3 className="font-semibold text-xs text-[#C6FF00] uppercase">
                Posts ({posts.length})
              </h3>
              {posts.slice(0, 6).map((post) => (
                <div key={post.id} className="text-xs border-b border-zinc-800 pb-2 flex justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">{post.title}</p>
                    <p className="text-zinc-400 truncate">by {post.authorName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteContentAdmin('posts', post.id)}
                    className="text-red-400 hover:text-red-300 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Promoter Requests */}
      {tab === 'promoters' && (
        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-white">
            Organiser & Brand Inquiries ({promoterRequests.length})
          </h2>
          {promoterRequests.length === 0 ? (
            <p className="text-xs text-zinc-500">No promoter requests submitted yet.</p>
          ) : (
            promoterRequests.map((req) => (
              <div
                key={req.id}
                className="bg-[#111114] border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <p className="text-white font-semibold">
                    {req.eventName} · {req.city}
                  </p>
                  <p className="text-zinc-400">
                    {req.organiserName} ({req.contactEmail}) · {req.packageType}
                  </p>
                  {req.message && <p className="text-zinc-300">{req.message}</p>}
                </div>
                <select
                  value={req.status}
                  onChange={(e) =>
                    void updatePromoterStatusAdmin(
                      req.id,
                      e.target.value as 'pending' | 'contacted' | 'closed'
                    )
                  }
                  className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-200"
                >
                  <option value="pending">pending</option>
                  <option value="contacted">contacted</option>
                  <option value="closed">closed</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
