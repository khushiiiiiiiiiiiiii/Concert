import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ArtistHitTrack, TOURING_ARTIST_HITS } from '../data/artistHits';

interface MusicContextValue {
  currentTrack: ArtistHitTrack | null;
  isPlaying: boolean;
  isLoadingAudio: boolean;
  currentTime: number;
  duration: number;
  audioNotice: string | null;
  playTrack: (track: ArtistHitTrack) => Promise<void>;
  togglePlayPause: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (fraction: number) => void;
  closePlayer: () => void;
}

const MusicContext = createContext<MusicContextValue | undefined>(undefined);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previewCacheRef = useRef<Record<string, { url: string; artwork?: string }>>({});

  const [currentTrack, setCurrentTrack] = useState<ArtistHitTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audioRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 30);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      setIsPlaying(false);
      setAudioNotice('Preview stream unavailable here — open full track on Spotify or YouTube Music.');
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
  }, []);

  const playTrack = useCallback(
    async (track: ArtistHitTrack) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (currentTrack?.id === track.id) {
        if (audio.src) {
          if (audio.paused) {
            await audio.play().catch(() => {
              setAudioNotice('Playback blocked — tap Spotify or YouTube Music to listen.');
            });
          } else {
            audio.pause();
          }
          return;
        }
      }

      setCurrentTrack(track);
      setAudioNotice(null);
      setCurrentTime(0);
      setIsLoadingAudio(true);

      try {
        let cached = previewCacheRef.current[track.id];
        if (!cached) {
          const resp = await fetch(
            `https://itunes.apple.com/search?term=${encodeURIComponent(
              track.itunesQuery
            )}&entity=song&limit=1`
          );
          if (resp.ok) {
            const json = (await resp.json()) as {
              results?: Array<{ previewUrl?: string; artworkUrl100?: string }>;
            };
            const first = json.results?.[0];
            if (first?.previewUrl) {
              cached = {
                url: first.previewUrl,
                artwork: first.artworkUrl100,
              };
              previewCacheRef.current[track.id] = cached;
            }
          }
        }

        if (!cached?.url) {
          audio.pause();
          audio.removeAttribute('src');
          setIsPlaying(false);
          setAudioNotice('30s preview unavailable — listen to the full track on Spotify or YouTube Music.');
          return;
        }

        audio.src = cached.url;
        await audio.play();
      } catch {
        setIsPlaying(false);
        setAudioNotice('30s preview unavailable — listen to the full track on Spotify or YouTube Music.');
      } finally {
        setIsLoadingAudio(false);
      }
    },
    [currentTrack]
  );

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (!audio.src) {
      void playTrack(currentTrack);
      return;
    }
    if (audio.paused) {
      void audio.play().catch(() => {
        setAudioNotice('Tap Spotify or YouTube Music to listen.');
      });
    } else {
      audio.pause();
    }
  }, [currentTrack, playTrack]);

  const nextTrack = useCallback(() => {
    if (!currentTrack) return;
    const idx = TOURING_ARTIST_HITS.findIndex((t) => t.id === currentTrack.id);
    const next = TOURING_ARTIST_HITS[(idx + 1) % TOURING_ARTIST_HITS.length];
    void playTrack(next);
  }, [currentTrack, playTrack]);

  const prevTrack = useCallback(() => {
    if (!currentTrack) return;
    const idx = TOURING_ARTIST_HITS.findIndex((t) => t.id === currentTrack.id);
    const prev =
      TOURING_ARTIST_HITS[(idx - 1 + TOURING_ARTIST_HITS.length) % TOURING_ARTIST_HITS.length];
    void playTrack(prev);
  }, [currentTrack, playTrack]);

  const seek = useCallback((fraction: number) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    audio.currentTime = Math.max(0, Math.min(1, fraction)) * audio.duration;
  }, []);

  const closePlayer = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
    }
    setCurrentTrack(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setAudioNotice(null);
  }, []);

  return (
    <MusicContext.Provider
      value={{
        currentTrack,
        isPlaying,
        isLoadingAudio,
        currentTime,
        duration,
        audioNotice,
        playTrack,
        togglePlayPause,
        nextTrack,
        prevTrack,
        seek,
        closePlayer,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error('useMusic must be used inside MusicProvider');
  }
  return ctx;
}
