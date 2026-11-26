import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, Layers, Users } from 'lucide-react';
import { ScenePhoto, SceneReview, StageLayoutData, StageZoneInfo } from '../types/scene';

interface StageLayoutViewerProps {
  stageLayout: StageLayoutData;
  reviews: SceneReview[];
  photos: ScenePhoto[];
}

export function StageLayoutViewer({ stageLayout, reviews, photos }: StageLayoutViewerProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    stageLayout.zones[0]?.id || 'stage'
  );

  const selectedZone: StageZoneInfo | undefined = useMemo(
    () => stageLayout.zones.find((z) => z.id === selectedZoneId) || stageLayout.zones[0],
    [stageLayout.zones, selectedZoneId]
  );

  const zoneReviews = useMemo(() => {
    if (!selectedZone?.ticketTier) return [];
    return reviews.filter((r) => r.ticketCategory === selectedZone.ticketTier);
  }, [reviews, selectedZone]);

  const zonePhotos = useMemo(() => {
    if (!selectedZone?.ticketTier) return [];
    return photos.filter((p) => p.category === selectedZone.ticketTier);
  }, [photos, selectedZone]);

  const findZone = (id: string) => stageLayout.zones.find((z) => z.id === id);

  return (
    <div className="space-y-5">
      {/* Truth & Verification Banner */}
      <div
        className={`rounded-xl border p-4 flex items-start gap-3 ${
          stageLayout.isVerifiedLayout
            ? 'bg-[#111114] border-zinc-800'
            : 'bg-amber-950/20 border-amber-500/30'
        }`}
      >
        {stageLayout.isVerifiedLayout ? (
          <CheckCircle2 className="w-5 h-5 text-[#C6FF00] shrink-0 mt-0.5" />
        ) : (
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        )}
        <div className="text-sm space-y-1">
          <p className="font-semibold text-white">
            {stageLayout.isVerifiedLayout
              ? 'Venue Floorplan & Sightlines'
              : 'Official stage layout has not been verified yet'}
          </p>
          <p className="text-xs text-zinc-400 leading-relaxed">
            {stageLayout.layoutNotes ||
              'Interactive diagram based on standard arena configurations. Click any zone to inspect crowd density, sightlines, and real attendee photos.'}
          </p>
        </div>
      </div>

      {/* Custom Uploaded Stage Image if Admin provided one */}
      {stageLayout.layoutImageUrl && (
        <div className="rounded-xl overflow-hidden border border-zinc-800 bg-[#111114]">
          <img
            src={stageLayout.layoutImageUrl}
            alt="Event Stage Map"
            className="w-full max-h-96 object-contain bg-black"
          />
        </div>
      )}

      {/* Interactive Floorplan + Side Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#111114] border border-zinc-800 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-200">
              <Layers className="w-4 h-4 text-[#C6FF00]" />
              Interactive Zone Map — Tap a section
            </span>
            <span>North / Stage Front</span>
          </div>

          <svg
            viewBox="0 0 600 440"
            className="w-full h-auto rounded-lg bg-[#09090B] border border-zinc-800/80"
            role="img"
            aria-label="Interactive concert stage and zone layout"
          >
            {/* Stage */}
            <g
              onClick={() => setSelectedZoneId('stage')}
              className="cursor-pointer"
            >
              <rect
                x="140"
                y="20"
                width="320"
                height="62"
                rx="8"
                fill={selectedZoneId === 'stage' ? '#C6FF00' : '#18181B'}
                stroke={selectedZoneId === 'stage' ? '#C6FF00' : '#3F3F46'}
                strokeWidth="2"
              />
              <rect
                x="265"
                y="82"
                width="70"
                height="48"
                rx="4"
                fill={selectedZoneId === 'stage' ? '#C6FF00' : '#18181B'}
                stroke={selectedZoneId === 'stage' ? '#C6FF00' : '#3F3F46'}
                strokeWidth="2"
              />
              <text
                x="300"
                y="56"
                textAnchor="middle"
                fill={selectedZoneId === 'stage' ? '#09090B' : '#FFFFFF'}
                fontSize="14"
                fontWeight="700"
              >
                MAIN STAGE & RUNWAY
              </text>
            </g>

            {/* Fanpit */}
            {findZone('fanpit') && (
              <g onClick={() => setSelectedZoneId('fanpit')} className="cursor-pointer">
                <rect
                  x="130"
                  y="142"
                  width="340"
                  height="72"
                  rx="8"
                  fill={selectedZoneId === 'fanpit' ? 'rgba(198,255,0,0.22)' : '#141418'}
                  stroke={selectedZoneId === 'fanpit' ? '#C6FF00' : '#52525B'}
                  strokeWidth="2"
                />
                <text x="300" y="182" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
                  FANPIT BARRICADE
                </text>
              </g>
            )}

            {/* VIP Deck */}
            {findZone('vip') && (
              <g onClick={() => setSelectedZoneId('vip')} className="cursor-pointer">
                <rect
                  x="24"
                  y="150"
                  width="92"
                  height="160"
                  rx="8"
                  fill={selectedZoneId === 'vip' ? 'rgba(139,92,246,0.32)' : '#16141F'}
                  stroke={selectedZoneId === 'vip' ? '#A78BFA' : '#5B21B6'}
                  strokeWidth="2"
                />
                <text x="70" y="226" textAnchor="middle" fill="#E9D5FF" fontSize="12" fontWeight="700">
                  VIP
                </text>
                <text x="70" y="244" textAnchor="middle" fill="#C4B5FD" fontSize="10">
                  ELEVATED
                </text>
              </g>
            )}

            {/* GA Floor */}
            {findZone('ga') && (
              <g onClick={() => setSelectedZoneId('ga')} className="cursor-pointer">
                <rect
                  x="130"
                  y="228"
                  width="340"
                  height="112"
                  rx="8"
                  fill={selectedZoneId === 'ga' ? 'rgba(198,255,0,0.18)' : '#121216'}
                  stroke={selectedZoneId === 'ga' ? '#C6FF00' : '#3F3F46'}
                  strokeWidth="2"
                />
                <text x="300" y="286" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
                  GENERAL ADMISSION (GA)
                </text>
              </g>
            )}

            {/* Seating / Bleachers */}
            {findZone('seating') && (
              <g onClick={() => setSelectedZoneId('seating')} className="cursor-pointer">
                <rect
                  x="130"
                  y="352"
                  width="340"
                  height="44"
                  rx="8"
                  fill={selectedZoneId === 'seating' ? 'rgba(198,255,0,0.18)' : '#141418'}
                  stroke={selectedZoneId === 'seating' ? '#C6FF00' : '#3F3F46'}
                  strokeWidth="2"
                />
                <text x="300" y="379" textAnchor="middle" fill="#D4D4D8" fontSize="12" fontWeight="600">
                  SEATING / LOUNGE TIER
                </text>
              </g>
            )}

            {/* Facilities */}
            {findZone('food') && (
              <g onClick={() => setSelectedZoneId('food')} className="cursor-pointer">
                <rect
                  x="484"
                  y="150"
                  width="92"
                  height="96"
                  rx="8"
                  fill={selectedZoneId === 'food' ? 'rgba(198,255,0,0.2)' : '#141418'}
                  stroke={selectedZoneId === 'food' ? '#C6FF00' : '#3F3F46'}
                  strokeWidth="1.5"
                />
                <text x="530" y="202" textAnchor="middle" fill="#D4D4D8" fontSize="11" fontWeight="600">
                  FOOD & BARS
                </text>
              </g>
            )}

            {findZone('water') && (
              <g onClick={() => setSelectedZoneId('water')} className="cursor-pointer">
                <rect
                  x="484"
                  y="258"
                  width="92"
                  height="42"
                  rx="6"
                  fill={selectedZoneId === 'water' ? 'rgba(56,189,248,0.22)' : '#141418'}
                  stroke={selectedZoneId === 'water' ? '#38BDF8' : '#3F3F46'}
                  strokeWidth="1.5"
                />
                <text x="530" y="283" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="600">
                  WATER
                </text>
              </g>
            )}

            {findZone('toilets') && (
              <g onClick={() => setSelectedZoneId('toilets')} className="cursor-pointer">
                <rect
                  x="484"
                  y="310"
                  width="92"
                  height="42"
                  rx="6"
                  fill={selectedZoneId === 'toilets' ? 'rgba(198,255,0,0.2)' : '#141418'}
                  stroke={selectedZoneId === 'toilets' ? '#C6FF00' : '#3F3F46'}
                  strokeWidth="1.5"
                />
                <text x="530" y="335" textAnchor="middle" fill="#D4D4D8" fontSize="11" fontWeight="600">
                  WASHROOMS
                </text>
              </g>
            )}

            {findZone('gates') && (
              <g onClick={() => setSelectedZoneId('gates')} className="cursor-pointer">
                <rect
                  x="24"
                  y="352"
                  width="92"
                  height="44"
                  rx="6"
                  fill={selectedZoneId === 'gates' ? 'rgba(198,255,0,0.2)' : '#141418'}
                  stroke={selectedZoneId === 'gates' ? '#C6FF00' : '#3F3F46'}
                  strokeWidth="1.5"
                />
                <text x="70" y="378" textAnchor="middle" fill="#D4D4D8" fontSize="11" fontWeight="600">
                  ENTRY GATES
                </text>
              </g>
            )}

            {findZone('exits') && (
              <g onClick={() => setSelectedZoneId('exits')} className="cursor-pointer">
                <rect
                  x="484"
                  y="362"
                  width="92"
                  height="34"
                  rx="6"
                  fill={selectedZoneId === 'exits' ? 'rgba(239,68,68,0.25)' : '#1A1113'}
                  stroke={selectedZoneId === 'exits' ? '#EF4444' : '#7F1D1D'}
                  strokeWidth="1.5"
                />
                <text x="530" y="383" textAnchor="middle" fill="#FCA5A5" fontSize="10" fontWeight="600">
                  EXITS E1–E3
                </text>
              </g>
            )}
          </svg>

          {/* Quick Zone Selector Buttons */}
          <div className="flex flex-wrap gap-2">
            {stageLayout.zones.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setSelectedZoneId(z.id)}
                className={`px-3 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                  selectedZoneId === z.id
                    ? 'bg-[#C6FF00] text-black border-[#C6FF00] font-semibold'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>
        </div>

        {/* Side Zone Inspector */}
        <div className="lg:col-span-5 bg-[#111114] border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-5">
          {selectedZone ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-zinc-400">
                    {selectedZone.verification}
                  </span>
                  <h4 className="font-display text-xl font-bold text-white mt-0.5">
                    {selectedZone.label}
                  </h4>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">{selectedZone.description}</p>

              {(selectedZone.viewingAngle || selectedZone.crowdDensity) && (
                <div className="space-y-2.5 pt-3 border-t border-zinc-800/80 text-xs">
                  {selectedZone.viewingAngle && (
                    <div className="flex items-start gap-2.5">
                      <Eye className="w-4 h-4 text-[#C6FF00] shrink-0 mt-0.5" />
                      <div>
                        <span className="text-zinc-400 block">Sightline</span>
                        <span className="text-zinc-200">{selectedZone.viewingAngle}</span>
                      </div>
                    </div>
                  )}
                  {selectedZone.crowdDensity && (
                    <div className="flex items-start gap-2.5">
                      <Users className="w-4 h-4 text-[#C6FF00] shrink-0 mt-0.5" />
                      <div>
                        <span className="text-zinc-400 block">Crowd Density</span>
                        <span className="text-zinc-200">{selectedZone.crowdDensity}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Section-filtered attendee photos */}
              {selectedZone.ticketTier && (
                <div className="pt-3 border-t border-zinc-800/80 space-y-2.5">
                  <p className="text-xs font-semibold text-white">
                    Attendee Views from {selectedZone.ticketTier} ({zonePhotos.length})
                  </p>
                  {zonePhotos.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {zonePhotos.slice(0, 4).map((p) => (
                        <div key={p.id} className="rounded-lg overflow-hidden border border-zinc-800 bg-zinc-900">
                          <img
                            src={p.imageUrl}
                            alt={p.caption || selectedZone.label}
                            className="w-full h-24 object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500">
                      No attendee photos uploaded specifically for {selectedZone.ticketTier} yet.
                    </p>
                  )}

                  {zoneReviews.length > 0 && (
                    <div className="pt-2 space-y-2">
                      <p className="text-xs font-semibold text-white">
                        Latest {selectedZone.ticketTier} Note
                      </p>
                      <blockquote className="text-xs text-zinc-300 bg-zinc-900/80 border border-zinc-800 rounded-lg p-3 leading-relaxed">
                        “{zoneReviews[0].comment}”
                        <footer className="text-[11px] text-zinc-500 mt-1.5">
                          — {zoneReviews[0].authorName} · {zoneReviews[0].overallRating}/5
                        </footer>
                      </blockquote>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
