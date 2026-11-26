import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, LogOut, Shield, Star, Upload, User } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useScene } from '../context/SceneContext';
import { EVENT_CATEGORIES, INDIAN_CITIES } from '../data/seedData';
import { compressImageFile } from '../utils/imageCompression';

export function ProfilePage() {
  const {
    firebaseUser,
    profile,
    isAdmin,
    openAuthModal,
    logout,
    updateUserProfile,
    unblockUser,
  } = useAuth();
  const { reviews, events, followedUserIds } = useScene();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || '');
  const [preferredCities, setPreferredCities] = useState<string[]>(
    profile?.preferredCities || ['Delhi NCR']
  );
  const [preferredGenres, setPreferredGenres] = useState<string[]>(
    profile?.preferredGenres || ['Electronic Music']
  );
  const [favouriteArtistsInput, setFavouriteArtistsInput] = useState(
    (profile?.favouriteArtists || []).join(', ')
  );
  const [showAttendingPublicly, setShowAttendingPublicly] = useState(
    profile?.showAttendingPublicly ?? true
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    profile?.notificationsEnabled ?? true
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setPhotoURL(profile.photoURL || '');
      setPreferredCities(profile.preferredCities);
      setPreferredGenres(profile.preferredGenres);
      setFavouriteArtistsInput(profile.favouriteArtists.join(', '));
      setShowAttendingPublicly(profile.showAttendingPublicly);
      setNotificationsEnabled(profile.notificationsEnabled);
    }
  }, [profile]);

  const myReviews = useMemo(
    () => (firebaseUser ? reviews.filter((r) => r.userId === firebaseUser.uid) : []),
    [reviews, firebaseUser]
  );

  if (!firebaseUser || !profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <SeoHead
          title="Your Profile | GIG GRID"
          description="Manage your preferred Indian concert cities, genres, reviews, and privacy settings on GIG GRID."
        />
        <User className="w-10 h-10 text-[#C6FF00] mx-auto" />
        <h1 className="font-display text-2xl font-bold text-white">Sign in to your GIG GRID profile</h1>
        <p className="text-sm text-zinc-400">
          Sync saved concerts, publish reviews, follow regular attendees, and manage your cities.
        </p>
        <button
          type="button"
          onClick={openAuthModal}
          className="px-6 py-3 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] cursor-pointer"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  const toggleItem = (list: string[], item: string, setter: (val: string[]) => void) => {
    if (list.includes(item)) {
      if (list.length > 1) setter(list.filter((i) => i !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFile(file, { maxDimension: 360, maxChars: 120000 });
    setPhotoURL(compressed.dataUrl);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await updateUserProfile({
        displayName,
        photoURL,
        preferredCities,
        preferredGenres,
        favouriteArtists: favouriteArtistsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        showAttendingPublicly,
        notificationsEnabled,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <SeoHead
        title={`${profile.displayName} — Profile | GIG GRID`}
        description="Manage your GIG GRID profile, cities, favourite artists, reviews, and privacy settings."
      />

      {/* Profile Header */}
      <header className="bg-[#111114] border border-zinc-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {photoURL ? (
            <img
              src={photoURL}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-xl object-cover border border-zinc-700"
            />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xl font-bold text-[#C6FF00]">
              {profile.displayName.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="font-display text-2xl font-bold text-white">{profile.displayName}</h1>
            <p className="text-xs text-zinc-400">{profile.email}</p>
            <p className="text-xs text-zinc-500 mt-1 font-mono-tabular">
              {myReviews.length} reviews · {followedUserIds.length} following
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Console</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Settings Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 bg-[#111114] border border-zinc-800 rounded-2xl p-6 space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Profile Preferences</h2>
            {savedNotice && <span className="text-xs text-[#C6FF00]">Saved</span>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Profile Picture
              </label>
              <label className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-2.5 text-xs text-zinc-300 cursor-pointer">
                <Upload className="w-4 h-4 text-[#C6FF00]" />
                <span>Upload new avatar</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-2">
              Preferred Cities
            </label>
            <div className="flex flex-wrap gap-2">
              {INDIAN_CITIES.map((c) => {
                const active = preferredCities.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleItem(preferredCities, c, setPreferredCities)}
                    className={`px-3 py-1.5 text-xs rounded-lg border cursor-pointer ${
                      active
                        ? 'bg-[#C6FF00] text-black border-[#C6FF00] font-semibold'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-2">
              Preferred Genres
            </label>
            <div className="flex flex-wrap gap-2">
              {EVENT_CATEGORIES.map((g) => {
                const active = preferredGenres.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleItem(preferredGenres, g, setPreferredGenres)}
                    className={`px-3 py-1.5 text-xs rounded-lg border cursor-pointer ${
                      active
                        ? 'bg-[#C6FF00] text-black border-[#C6FF00] font-semibold'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Favourite Artists (comma separated)
            </label>
            <input
              type="text"
              value={favouriteArtistsInput}
              onChange={(e) => setFavouriteArtistsInput(e.target.value)}
              placeholder="Diljit Dosanjh, Seedhe Maut, Mind Against"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-500"
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-zinc-800 text-xs">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-zinc-300">Show events I’m attending publicly</span>
              <input
                type="checkbox"
                checked={showAttendingPublicly}
                onChange={(e) => setShowAttendingPublicly(e.target.checked)}
                className="accent-[#C6FF00] w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-zinc-300">Receive line-up & venue update alerts</span>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="accent-[#C6FF00] w-4 h-4"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </form>

        {/* Right Sidebar: Reviews & GIG GRID Pro Preview + Blocked Users */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-gradient-to-br from-[#14141A] to-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#C6FF00] text-xs font-semibold uppercase tracking-wider">
              <Crown className="w-4 h-4" />
              <span>GIG GRID Insider (Coming Soon)</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Early stage-map drops, instant metro curfew alerts, and curated pre-party perks across
              India. Always free for reading & writing reviews.
            </p>
          </div>

          <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-white">Your Review History</h3>
            {myReviews.length === 0 ? (
              <p className="text-xs text-zinc-500">
                You haven’t written any event reviews yet.
              </p>
            ) : (
              <div className="space-y-3">
                {myReviews.map((r) => {
                  const ev = events.find((e) => e.id === r.eventId);
                  return (
                    <Link
                      key={r.id}
                      to={ev ? `/events/${ev.slug}` : '/discover'}
                      className="block pb-2.5 border-b border-zinc-800/80 last:border-0 last:pb-0 text-xs"
                    >
                      <div className="flex items-center justify-between text-white font-medium">
                        <span className="truncate">{ev?.title || 'Event'}</span>
                        <span className="inline-flex items-center gap-1 text-[#C6FF00] shrink-0">
                          <Star className="w-3 h-3 fill-[#C6FF00]" />
                          {r.overallRating}
                        </span>
                      </div>
                      <p className="text-zinc-400 line-clamp-2 mt-1">{r.comment}</p>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {profile.blockedUserIds.length > 0 && (
            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-white">
                Blocked Accounts ({profile.blockedUserIds.length})
              </h3>
              <ul className="space-y-2 text-xs">
                {profile.blockedUserIds.map((uid) => (
                  <li key={uid} className="flex items-center justify-between text-zinc-400">
                    <span className="truncate max-w-[160px]">{uid}</span>
                    <button
                      type="button"
                      onClick={() => void unblockUser(uid)}
                      className="text-[#C6FF00] hover:underline cursor-pointer"
                    >
                      Unblock
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
