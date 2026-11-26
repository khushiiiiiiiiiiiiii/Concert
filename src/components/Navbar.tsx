import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Bookmark, ChevronDown, MapPin, Search, Shield, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useScene } from '../context/SceneContext';
import { INDIAN_CITIES } from '../data/seedData';
import { IndianCity } from '../types/scene';
import { NotificationCenter, useSceneNotifications } from './NotificationCenter';

interface NavbarProps {
  onOpenSearch: () => void;
}

export function Navbar({ onOpenSearch }: NavbarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { firebaseUser, profile, isAdmin, openAuthModal } = useAuth();
  const { selectedCity, setSelectedCity } = useScene();
  const { unreadCount } = useSceneNotifications();
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems = [
    { label: 'Discover', to: '/discover' },
    { label: 'Concerts', to: '/discover?category=Concerts' },
    { label: 'Festivals', to: '/discover?category=Festivals' },
    { label: 'Sold Out', to: '/sold-out' },
    { label: 'Hits', to: '/hits' },
    { label: 'Guides', to: '/guides' },
    { label: 'Community', to: '/community' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#09090B]/90 backdrop-blur-md border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 lg:h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single clean bold wordmark */}
        <Link
          to="/"
          className="font-display text-xl sm:text-2xl font-extrabold tracking-tighter text-white whitespace-nowrap shrink-0 hover:text-[#C6FF00] transition-colors"
        >
          GIG GRID
        </Link>

        {/* Zone 2: Clean single-line editorial navigation */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-zinc-400">
          {navItems.map((item) => {
            const active =
              item.to === '/discover'
                ? pathname === '/discover'
                : pathname.startsWith(item.to.split('?')[0]) && item.to.indexOf('?') === -1;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-white border-[#C6FF00]'
                    : 'border-transparent hover:text-white hover:border-zinc-700'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Search, City Selector, Alerts & Account */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search events, artists, and venues"
            className="hidden sm:flex items-center gap-2 px-3 py-2 text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-lg hover:text-white hover:border-zinc-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-zinc-400" />
            <span>Search</span>
          </button>

          {/* City Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen(false);
                setCityMenuOpen((prev) => !prev);
              }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#C6FF00]" />
              <span className="max-w-[90px] truncate">{selectedCity}</span>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            </button>

            {cityMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setCityMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-52 bg-[#111114] border border-zinc-800 rounded-xl shadow-2xl py-1.5 z-50">
                  {INDIAN_CITIES.map((city: IndianCity) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        setSelectedCity(city);
                        setCityMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        selectedCity === city
                          ? 'text-[#C6FF00] bg-zinc-900 font-semibold'
                          : 'text-zinc-300 hover:bg-zinc-900/70 hover:text-white'
                      }`}
                    >
                      <span>{city}</span>
                      {selectedCity === city && <span className="text-[11px]">Active</span>}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Notification Bell Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setCityMenuOpen(false);
                setNotifOpen((prev) => !prev);
              }}
              aria-label="Tour and show notifications"
              className={`relative flex items-center justify-center w-9 h-9 bg-zinc-900 border rounded-lg transition-colors shrink-0 cursor-pointer ${
                notifOpen
                  ? 'border-[#C6FF00] text-[#C6FF00]'
                  : 'border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700'
              }`}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#C6FF00] text-black text-[10px] font-bold flex items-center justify-center leading-none">
                  {unreadCount}
                </span>
              )}
            </button>

            <NotificationCenter open={notifOpen} onClose={() => setNotifOpen(false)} />
          </div>

          <Link
            to="/saved"
            aria-label="Saved events"
            className="hidden md:flex items-center justify-center w-9 h-9 text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 rounded-lg transition-colors shrink-0"
          >
            <Bookmark className="w-4 h-4" />
          </Link>

          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-200 bg-zinc-900 border border-zinc-700 rounded-lg hover:border-[#C6FF00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-[#C6FF00]" />
              <span>Admin</span>
            </button>
          )}

          {firebaseUser ? (
            <Link
              to="/profile"
              className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 text-xs font-medium text-zinc-100 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors whitespace-nowrap shrink-0"
            >
              {profile?.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-md object-cover"
                />
              ) : (
                <span className="w-6 h-6 rounded-md bg-zinc-800 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-[#C6FF00]" />
                </span>
              )}
              <span className="hidden sm:inline max-w-[90px] truncate">
                {profile?.displayName || 'Profile'}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className="px-3.5 sm:px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
