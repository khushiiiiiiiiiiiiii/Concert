import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, Compass, MessageSquare, Search, User } from 'lucide-react';

interface MobileBottomNavProps {
  onOpenSearch: () => void;
}

export function MobileBottomNav({ onOpenSearch }: MobileBottomNavProps) {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#09090B]/95 backdrop-blur-md border-t border-zinc-800/90"
    >
      <div className="grid grid-cols-5 h-14 items-center">
        <Link
          to="/discover"
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium transition-colors ${
            pathname === '/' || pathname === '/discover'
              ? 'text-[#C6FF00]'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Compass className="w-5 h-5 mb-0.5" />
          <span>Explore</span>
        </Link>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
        >
          <Search className="w-5 h-5 mb-0.5" />
          <span>Search</span>
        </button>

        <Link
          to="/community"
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium transition-colors ${
            pathname.startsWith('/community')
              ? 'text-[#C6FF00]'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <MessageSquare className="w-5 h-5 mb-0.5" />
          <span>Community</span>
        </Link>

        <Link
          to="/saved"
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium transition-colors ${
            pathname.startsWith('/saved')
              ? 'text-[#C6FF00]'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Bookmark className="w-5 h-5 mb-0.5" />
          <span>Saved</span>
        </Link>

        <Link
          to="/profile"
          className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium transition-colors ${
            pathname.startsWith('/profile') || pathname.startsWith('/admin')
              ? 'text-[#C6FF00]'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <User className="w-5 h-5 mb-0.5" />
          <span>Profile</span>
        </Link>
      </div>
    </nav>
  );
}
