import React, { useEffect, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Coffee, ExternalLink, MapPin, Train } from 'lucide-react';

interface VenueMapProps {
  venueName: string;
  city: string;
  address?: string;
  nearestStation?: string;
}

interface ResolvedPlace {
  name: string;
  formattedAddress: string;
  lat: number;
  lng: number;
  googleMapsURI?: string;
  kind: 'venue' | 'transit' | 'cafe';
}

interface LatLngLike {
  lat: (() => number) | number;
  lng: (() => number) | number;
}

function extractLatLng(loc: LatLngLike | null | undefined) {
  if (!loc) return null;
  const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
  const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return { lat, lng };
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError') ||
    msg.includes('429')
  );
}

function VenueMapInner({ venueName, city, address, nearestStation }: VenueMapProps) {
  const status = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');

  const [venuePlace, setVenuePlace] = useState<ResolvedPlace | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<ResolvedPlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<ResolvedPlace | null>(null);
  const [loadingPlace, setLoadingPlace] = useState(true);
  const [lookupError, setLookupError] = useState<string | null>(null);

  useEffect(() => {
    if (!placesLib) return;
    let cancelled = false;

    async function resolveVenue() {
      if (!placesLib) return;
      setLoadingPlace(true);
      setLookupError(null);
      try {
        const searchQuery = `${venueName}, ${city}, India`;
        const { places } = await placesLib.Place.searchByText({
          textQuery: searchQuery,
          fields: ['displayName', 'formattedAddress', 'location', 'googleMapsURI'],
          maxResultCount: 1,
        });

        if (cancelled) return;

        const first = places?.[0];
        const coords = extractLatLng(first?.location as LatLngLike | undefined);
        if (!first || !coords) {
          setLookupError('Live map pin could not be resolved for this venue yet.');
          setLoadingPlace(false);
          return;
        }

        const mainPlace: ResolvedPlace = {
          name: first.displayName || venueName,
          formattedAddress: first.formattedAddress || address || `${venueName}, ${city}`,
          lat: coords.lat,
          lng: coords.lng,
          googleMapsURI: first.googleMapsURI || undefined,
          kind: 'venue',
        };
        setVenuePlace(mainPlace);
        setSelectedPlace(mainPlace);

        try {
          const nearbyResult = await placesLib.Place.searchNearby({
            locationRestriction: {
              center: { lat: coords.lat, lng: coords.lng },
              radius: 1800,
            },
            includedTypes: ['subway_station', 'train_station', 'cafe'],
            maxResultCount: 6,
            fields: ['displayName', 'formattedAddress', 'location', 'googleMapsURI', 'types'],
          });

          if (!cancelled && nearbyResult?.places) {
            const parsed: ResolvedPlace[] = [];
            for (const p of nearbyResult.places) {
              const pCoords = extractLatLng(p.location as LatLngLike | undefined);
              if (!pCoords) continue;
              const isTransit = (p.types || []).some(
                (t: string) => t === 'subway_station' || t === 'train_station'
              );
              parsed.push({
                name: p.displayName || 'Nearby Spot',
                formattedAddress: p.formattedAddress || '',
                lat: pCoords.lat,
                lng: pCoords.lng,
                googleMapsURI: p.googleMapsURI || undefined,
                kind: isTransit ? 'transit' : 'cafe',
              });
            }
            setNearbyPlaces(parsed);
          }
        } catch (nearbyErr) {
          if (isQuotaError(nearbyErr)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
        }
      } catch (err) {
        if (!cancelled) {
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          setLookupError('Unable to load live Google Maps location details right now.');
        }
      } finally {
        if (!cancelled) setLoadingPlace(false);
      }
    }

    void resolveVenue();
    return () => {
      cancelled = true;
    };
  }, [placesLib, venueName, city, address]);

  const fallbackMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${venueName}, ${city}, India`
  )}`;

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-72 sm:h-80 rounded-xl bg-[#111114] border border-zinc-800 p-6 flex flex-col items-center justify-center text-center gap-3">
        <MapPin className="w-7 h-7 text-[#C6FF00]" />
        <div>
          <p className="font-display font-semibold text-white">{venueName}</p>
          <p className="text-xs text-zinc-400 mt-1">{address || `${venueName}, ${city}`}</p>
        </div>
        <a
          href={fallbackMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] transition-colors"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  if (loadingPlace || !venuePlace) {
    return (
      <div className="h-72 sm:h-80 rounded-xl bg-[#111114] border border-zinc-800 p-6 flex flex-col items-center justify-center text-center gap-3">
        {lookupError ? (
          <>
            <MapPin className="w-7 h-7 text-zinc-400" />
            <p className="text-sm text-zinc-300">{lookupError}</p>
            <a
              href={fallbackMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] transition-colors"
            >
              <span>Search {venueName} on Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </>
        ) : (
          <div className="space-y-2">
            <div className="w-8 h-8 rounded-full border-2 border-[#C6FF00] border-t-transparent animate-spin mx-auto" />
            <p className="text-xs text-zinc-400">Resolving verified venue coordinates...</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative h-72 sm:h-80 w-full rounded-xl overflow-hidden border border-zinc-800 bg-[#111114]">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={{ lat: venuePlace.lat, lng: venuePlace.lng }}
          defaultZoom={15}
          gestureHandling="cooperative"
          className="w-full h-full"
        >
          <AdvancedMarker
            position={{ lat: venuePlace.lat, lng: venuePlace.lng }}
            onClick={() => setSelectedPlace(venuePlace)}
            title={venuePlace.name}
          >
            <Pin background="#C6FF00" glyphColor="#09090B" borderColor="#09090B" />
          </AdvancedMarker>

          {nearbyPlaces.map((np, idx) => (
            <AdvancedMarker
              key={`${np.name}-${idx}`}
              position={{ lat: np.lat, lng: np.lng }}
              onClick={() => setSelectedPlace(np)}
              title={np.name}
            >
              <Pin
                background={np.kind === 'transit' ? '#8B5CF6' : '#27272A'}
                glyphColor="#FFFFFF"
                borderColor="#09090B"
                scale={0.85}
              />
            </AdvancedMarker>
          ))}

          {selectedPlace && (
            <InfoWindow
              position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}
              onCloseClick={() => setSelectedPlace(null)}
            >
              <div className="p-1 max-w-[220px] text-zinc-900">
                <p className="font-semibold text-xs leading-snug">{selectedPlace.name}</p>
                {selectedPlace.formattedAddress && (
                  <p className="text-[11px] text-zinc-600 mt-0.5 line-clamp-2">
                    {selectedPlace.formattedAddress}
                  </p>
                )}
                <a
                  href={selectedPlace.googleMapsURI || fallbackMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold text-blue-700 hover:underline"
                >
                  <span>Directions</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>

      {/* Nearby Metro & Hangout Spots fetched live from Places API */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-zinc-200">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C6FF00]" />
            Venue
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Train className="w-3.5 h-3.5 text-purple-400" />
            {nearestStation || 'Nearby Transit'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Coffee className="w-3.5 h-3.5 text-zinc-400" />
            Pre-show spots ({nearbyPlaces.filter((p) => p.kind === 'cafe').length})
          </span>
        </div>

        <a
          href={venuePlace.googleMapsURI || fallbackMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[#C6FF00] font-medium hover:underline"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}

export function VenueMap(props: VenueMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const fallbackMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${props.venueName}, ${props.city}, India`
  )}`;

  if (!apiKey || apiKey === 'MY_GOOGLE_MAPS_API_KEY') {
    return (
      <div className="h-72 sm:h-80 rounded-xl bg-[#111114] border border-zinc-800 p-6 flex flex-col items-center justify-center text-center gap-3">
        <MapPin className="w-7 h-7 text-[#C6FF00]" />
        <div>
          <p className="font-display font-semibold text-white">{props.venueName}</p>
          <p className="text-xs text-zinc-400 mt-1">
            {props.address || `${props.venueName}, ${props.city}`}
          </p>
        </div>
        <a
          href={fallbackMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-black bg-[#C6FF00] rounded-lg hover:bg-[#d8ff4d] transition-colors"
        >
          <span>View Location on Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} libraries={['places']} language="en" region="IN">
      <VenueMapInner {...props} />
    </APIProvider>
  );
}
