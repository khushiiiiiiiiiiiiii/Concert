import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, CheckCheck, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useScene } from '../context/SceneContext';

interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
}

export interface SceneNotificationItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  to: string;
}

export function useSceneNotifications() {
  const { profile } = useAuth();
  const {
    events,
    selectedCity,
    savedEventIds,
    subscribedEventIds,
    readNotificationIds,
    notificationsEnabled,
  } = useScene();

  const items = useMemo<SceneNotificationItem[]>(() => {
    const list: SceneNotificationItem[] = [];

    // Subscribed or saved events first
    for (const ev of events) {
      if (subscribedEventIds.includes(ev.id) || savedEventIds.includes(ev.id)) {
        list.push({
          id: `notif-watch-${ev.id}`,
          title: `Show Prep Alert: ${ev.title}`,
          subtitle: `${ev.date} · Nearest metro: ${ev.metroInfo.nearestStation}`,
          tag: subscribedEventIds.includes(ev.id) ? 'Subscribed' : 'Saved',
          to: `/events/${ev.slug}`,
        });
      }
    }

    // Major confirmed India tour alerts
    const tourHighlights = [
      'evt-rolling-loud-mumbai-2026',
      'evt-fred-again-delhi-2026',
      'evt-the-fold-boris-delhi-2026',
      'evt-sunburn-closing-hugel-mumbai-2026',
      'evt-isf-gurugram-2026',
      'evt-lolla-india-2027',
      'evt-gorillaz-mumbai-2027',
      'evt-foo-fighters-mumbai-2027',
      'evt-johnnie-and-co-charlie-puth-mumbai-2027',
      'evt-martin-garrix-delhi-2027',
      'evt-alan-walker-mumbai-2027',
      'evt-weverse-con-india-2027',
    ];

    for (const id of tourHighlights) {
      const ev = events.find((e) => e.id === id);
      if (ev && !list.some((item) => item.to === `/events/${ev.slug}`)) {
        list.push({
          id: `notif-tour-${ev.id}`,
          title: ev.title,
          subtitle: `${ev.city} · ${ev.date} · Tickets via ${ev.ticketProvider}`,
          tag: ev.isSoldOut ? 'Sold Out' : 'Tour Drop',
          to: `/events/${ev.slug}`,
        });
      }
    }

    // City highlight
    const cityShow = events.find((e) => e.city === selectedCity);
    if (cityShow && !list.some((item) => item.to === `/events/${cityShow.slug}`)) {
      list.push({
        id: `notif-city-${cityShow.id}`,
        title: `Upcoming in ${selectedCity}: ${cityShow.title}`,
        subtitle: `${cityShow.venueName} · Check crowd reviews & stage layout`,
        tag: selectedCity,
        to: `/events/${cityShow.slug}`,
      });
    }

    return list.slice(0, 10);
  }, [events, savedEventIds, subscribedEventIds, selectedCity]);

  const unreadCount = useMemo(() => {
    const enabled = profile ? profile.notificationsEnabled : notificationsEnabled;
    if (!enabled) return 0;
    return items.filter((i) => !readNotificationIds.includes(i.id)).length;
  }, [items, readNotificationIds, profile, notificationsEnabled]);

  return { items, unreadCount };
}

export function NotificationCenter({ open, onClose }: NotificationCenterProps) {
  const navigate = useNavigate();
  const { profile, updateUserProfile } = useAuth();
  const {
    readNotificationIds,
    markNotificationRead,
    markAllNotificationsRead,
    notificationsEnabled,
    setNotificationsEnabled,
  } = useScene();

  const { items } = useSceneNotifications();

  if (!open) return null;

  const isEnabled = profile ? profile.notificationsEnabled : notificationsEnabled;

  const toggleAlerts = async () => {
    const next = !isEnabled;
    setNotificationsEnabled(next);
    if (profile) {
      await updateUserProfile({ notificationsEnabled: next });
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-16 sm:top-full sm:mt-2 sm:w-96 bg-[#111114] border border-zinc-800 rounded-2xl shadow-2xl z-50 overflow-hidden">
        <div className="px-4 py-3.5 border-b border-zinc-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#C6FF00]" />
            <span className="font-display font-bold text-sm text-white">
              Tour & Show Alerts
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => markAllNotificationsRead(items.map((i) => i.id))}
              title="Mark all read"
              className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-[#C6FF00] cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark read</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="p-1 text-zinc-400 hover:text-white rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Toggle */}
        <div className="px-4 py-2.5 bg-zinc-900/60 border-b border-zinc-800/80 flex items-center justify-between text-xs">
          <span className="text-zinc-300 flex items-center gap-1.5">
            {isEnabled ? (
              <Sparkles className="w-3.5 h-3.5 text-[#C6FF00]" />
            ) : (
              <BellOff className="w-3.5 h-3.5 text-zinc-500" />
            )}
            <span>Artist & metro drop alerts</span>
          </span>
          <button
            type="button"
            onClick={() => void toggleAlerts()}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
              isEnabled
                ? 'bg-[#C6FF00] text-black'
                : 'bg-zinc-800 text-zinc-300 hover:text-white'
            }`}
          >
            {isEnabled ? 'On' : 'Paused'}
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-zinc-800/70">
          {items.map((item) => {
            const isRead = readNotificationIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  markNotificationRead(item.id);
                  onClose();
                  navigate(item.to);
                }}
                className={`w-full text-left px-4 py-3 hover:bg-zinc-900/70 transition-colors flex items-start gap-3 cursor-pointer ${
                  isRead ? 'opacity-65' : ''
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    isRead ? 'bg-zinc-700' : 'bg-[#C6FF00]'
                  }`}
                />
                <div className="min-w-0 space-y-0.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#C6FF00]">
                    {item.tag}
                  </span>
                  <p className="text-xs font-semibold text-white line-clamp-1">{item.title}</p>
                  <p className="text-[11px] text-zinc-400 line-clamp-2">{item.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
