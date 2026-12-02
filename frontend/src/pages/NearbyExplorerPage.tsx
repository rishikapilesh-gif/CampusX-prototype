import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, LocateFixed, MapPin, Search } from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { OpportunityItem } from '../types';
import { EmptyState, MatchRing, SkeletonBlock } from '../components/ui/Common';
import { useToast } from '../context/ToastContext';

export const NearbyExplorerPage: React.FC = () => {
  const { addToast } = useToast();

  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locationDenied, setLocationDenied] = useState(false);
  const [radius, setRadius] = useState(25);
  const [cityFilter, setCityFilter] = useState('');
  const [category, setCategory] = useState('All');
  const [q, setQ] = useState('');

  const fetchNearby = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        radius: String(radius),
        city: cityFilter,
        category,
        q,
      });
      if (userCoords) {
        params.set('lat', String(userCoords.lat));
        params.set('lng', String(userCoords.lng));
      }
      const res = await apiRequest<{ opportunities: OpportunityItem[] }>(
        `/opportunities/nearby?${params.toString()}`
      );
      setOpportunities(res.opportunities);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to load nearby opportunities.', 'error');
    } finally {
      setLoading(false);
    }
  }, [radius, cityFilter, category, q, userCoords, addToast]);

  useEffect(() => {
    const timer = setTimeout(fetchNearby, 180);
    return () => clearTimeout(timer);
  }, [fetchNearby]);

  const requestBrowserLocation = () => {
    if (!navigator.geolocation) {
      setLocationDenied(true);
      addToast('Geolocation is not supported by your browser. Browse by city below.', 'info');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocationDenied(false);
        addToast('Distance calculated from your current location');
      },
      () => {
        setLocationDenied(true);
        addToast('Location permission declined — browsing by listed city/address.', 'info');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Nearby Opportunity Explorer
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--cx-muted)' }}>
            Discover on-campus workshops, local volunteering, and community events with real addresses
            and OpenStreetMap links.
          </p>
        </div>

        <button
          type="button"
          onClick={requestBrowserLocation}
          className="cx-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 self-start"
        >
          <LocateFixed className="w-4 h-4" />
          {userCoords ? 'Refresh my location' : 'Use my location for distance'}
        </button>
      </div>

      {locationDenied && (
        <div
          className="p-3.5 rounded-xl border text-xs"
          style={{
            borderColor: 'var(--cx-border)',
            backgroundColor: 'var(--cx-card-secondary)',
            color: 'var(--cx-muted)',
          }}
        >
          Location permission was not granted. Showing verified/submitted addresses without
          distance estimates — filter by city or venue below.
        </div>
      )}

      <div className="cx-card p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div className="relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--cx-muted)' }}
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search venue, address, or title..."
              className="cx-input pl-10"
            />
          </div>

          <div>
            <label htmlFor="nearby-city" className="block text-xs font-semibold mb-1" style={{ color: 'var(--cx-muted)' }}>
              Filter by city
            </label>
            <input
              id="nearby-city"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              placeholder="e.g. Coimbatore"
              className="cx-input"
            />
          </div>

          <div>
            <label htmlFor="nearby-radius" className="block text-xs font-semibold mb-1" style={{ color: 'var(--cx-muted)' }}>
              {userCoords
                ? `Max distance: ${radius} km`
                : 'Distance filter (enable location above)'}
            </label>
            <input
              id="nearby-radius"
              type="range"
              min={1}
              max={50}
              disabled={!userCoords}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Workshop', 'Volunteering', 'Community', 'Club', 'Competition'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium border ${
                category === cat
                  ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                  : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          <SkeletonBlock className="h-28" />
          <SkeletonBlock className="h-28" />
        </div>
      ) : opportunities.length === 0 ? (
        <div className="cx-card p-6">
          <EmptyState
            icon={MapPin}
            title="No nearby opportunities found"
            description="Try increasing your distance radius or clearing the city filter."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {opportunities.map((opp) => (
            <div key={opp.id} className="cx-card p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300">
                      {opp.category}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300">
                      {opp.mode}
                    </span>
                    {typeof opp.distanceKm === 'number' && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                        {opp.distanceKm} km away
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/app/opportunities/${opp.id}`}
                    className="text-base font-bold hover:underline"
                  >
                    {opp.title}
                  </Link>
                </div>
                {opp.recommendation && <MatchRing score={opp.recommendation.overallScore} />}
              </div>

              <div className="text-xs space-y-1" style={{ color: 'var(--cx-muted)' }}>
                <div className="flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    <strong style={{ color: 'var(--cx-text)' }}>{opp.venue}</strong> — {opp.address}
                  </span>
                </div>
                <div>
                  Date:{' '}
                  {new Date(opp.date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}{' '}
                  · {opp.time}
                </div>
              </div>

              <div className="mt-auto pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--cx-border)' }}>
                {opp.openStreetMapUrl ? (
                  <a
                    href={opp.openStreetMapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-sky-400 inline-flex items-center gap-1 hover:underline"
                  >
                    View on OpenStreetMap <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                    Coordinates not provided
                  </span>
                )}
                <Link
                  to={`/app/opportunities/${opp.id}`}
                  className="cx-btn-primary px-3.5 py-1.5 rounded-xl text-xs font-semibold"
                >
                  Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
