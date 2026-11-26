import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-zinc-800/80 bg-[#09090B] mt-16 pb-20 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <Link to="/" className="font-display text-2xl font-extrabold tracking-tighter text-white">
            GIG GRID
          </Link>
          <p className="text-xs text-zinc-400 leading-relaxed max-w-xs">
            Know the vibe before you go. Real attendee reviews, metro exit guides, stage sightlines,
            and crowd intelligence for concerts & festivals across India.
          </p>
        </div>

        <div className="space-y-2.5 text-xs">
          <p className="font-semibold text-white">Explore India</p>
          <ul className="space-y-2 text-zinc-400">
            <li>
              <Link to="/discover?city=Delhi+NCR" className="hover:text-white">
                Concerts in Delhi NCR
              </Link>
            </li>
            <li>
              <Link to="/discover?city=Mumbai" className="hover:text-white">
                Concerts in Mumbai
              </Link>
            </li>
            <li>
              <Link to="/discover?city=Bangalore" className="hover:text-white">
                Events in Bangalore
              </Link>
            </li>
            <li>
              <Link to="/discover?category=Festivals" className="hover:text-white">
                Music Festivals 2026–2027
              </Link>
            </li>
            <li>
              <Link to="/sold-out" className="hover:text-red-300 text-red-400">
                Sold Out Shows
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <p className="font-semibold text-white">Attendee Intelligence</p>
          <ul className="space-y-2 text-zinc-400">
            <li>
              <Link to="/guides" className="hover:text-white">
                Concert & Venue Guides
              </Link>
            </li>
            <li>
              <Link to="/venues/nsic-exhibition-grounds" className="hover:text-white">
                NSIC Exhibition Grounds Guide
              </Link>
            </li>
            <li>
              <Link to="/venues/mahalaxmi-racecourse-mumbai" className="hover:text-white">
                Mahalaxmi Racecourse Guide
              </Link>
            </li>
            <li>
              <Link to="/community" className="hover:text-white">
                Community Discussions
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <p className="font-semibold text-white">Organisers & Transparency</p>
          <ul className="space-y-2 text-zinc-400">
            <li>
              <Link to="/promote" className="hover:text-white">
                Promote an Event
              </Link>
            </li>
            <li className="text-zinc-500">
              Ticket purchases are redirected to external official partners (BookMyShow, District,
              Skillbox). GIG GRID verifies or labels community-reported logistics transparently.
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 border-t border-zinc-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-zinc-500">
        <p>© {new Date().getFullYear()} GIG GRID India · Everything you need before the crowd.</p>
        <p>Community-powered live culture directory.</p>
      </div>
    </footer>
  );
}
