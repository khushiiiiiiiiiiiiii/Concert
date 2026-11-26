import React from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';

export function MiniAudioPlayer() {
  const {
    currentTrack,
    isPlaying,
    isLoadingAudio,
    currentTime,
    duration,
    audioNotice,
    togglePlayPause,
    nextTrack,
    prevTrack,
    seek,
    closePlayer,
  } = useMusic();

  if (!currentTrack) return null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      role="region"
      aria-label="Touring artist hits audio player"
      className="fixed bottom-16 lg:bottom-5 right-3 left-3 lg:left-auto lg:w-[430px] z-50 bg-[#111114]/95 backdrop-blur-xl border border-zinc-700/90 rounded-2xl shadow-2xl overflow-hidden"
    >
      {/* Progress scrubber */}
      <button
        type="button"
        aria-label="Seek track progress"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const frac = (e.clientX - rect.left) / rect.width;
          seek(frac);
        }}
        className="w-full h-1.5 bg-zinc-800 block cursor-pointer relative"
      >
        <span
          className="block h-full bg-[#C6FF00] transition-all duration-150"
          style={{ width: `${progressPct}%` }}
        />
      </button>

      <div className="p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={currentTrack.coverImage}
              alt={currentTrack.artist}
              className="w-11 h-11 rounded-lg object-cover border border-zinc-800 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{currentTrack.title}</p>
              <p className="text-[11px] text-[#C6FF00] truncate">{currentTrack.artist}</p>
              <Link
                to={`/events/${currentTrack.eventSlug}`}
                className="text-[10px] text-zinc-400 hover:text-white underline decoration-zinc-700 truncate block"
              >
                {currentTrack.tourBadge}
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={prevTrack}
              aria-label="Previous track"
              className="p-2 text-zinc-300 hover:text-white rounded-lg hover:bg-zinc-800 cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-9 h-9 rounded-full bg-[#C6FF00] text-black flex items-center justify-center hover:bg-[#d8ff4d] cursor-pointer"
            >
              {isLoadingAudio ? (
                <Music2 className="w-4 h-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={nextTrack}
              aria-label="Next track"
              className="p-2 text-zinc-300 hover:text-white rounded-lg hover:bg-zinc-800 cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={closePlayer}
              aria-label="Close music player"
              className="p-2 text-zinc-500 hover:text-white rounded-lg hover:bg-zinc-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 border-t border-zinc-800/80">
          <span className="text-zinc-400 truncate max-w-[230px]">
            {audioNotice || '30s Official Audio Preview'}
          </span>
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={currentTrack.spotifySearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-400 hover:underline font-medium"
            >
              <span>Spotify</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={currentTrack.youtubeMusicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-zinc-300 hover:text-white hover:underline font-medium"
            >
              <span>YouTube</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
