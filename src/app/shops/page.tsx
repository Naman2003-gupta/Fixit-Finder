// app/shops/page.tsx (updated)
'use client';

import { useState } from 'react';
import Link from 'next/link';
import ThreeDIcon from '@/components/ThreeDIcon';

interface Shop {
  id: string;
  name: string;
  address: string;
  location: { lat: number; lng: number };
  rating: number;
  reviewCount: number;
  phone: string;
  hours: string[];
  isOpen: boolean;
  website: string;
  photoRef?: string;
  priceLevel?: number;
  distance: number;
}

export default function ShopsPage() {
  const [location, setLocation] = useState('');
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  const handleFindShops = async (lat?: number, lng?: number) => {
    if (!lat || !lng) return;
    
    setLoading(true);
    setSearched(true);
    setUserLocation({ lat, lng });

    try {
      const response = await fetch(`/api/shops?lat=${lat}&lng=${lng}`);
      const data = await response.json();
      
      if (data.shops) {
        setShops(data.shops);
      }
    } catch (error) {
      console.error('Error fetching shops:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          handleFindShops(latitude, longitude);
        },
        () => {
          alert('Unable to get your location. Please enter manually.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  const handleManualSearch = async () => {
    // Geocode the address first
    try {
      const geocodeResponse = await fetch(
        `/api/geocode?address=${encodeURIComponent(location)}`
      );
      const geocodeData = await geocodeResponse.json();
      
      if (geocodeData.lat && geocodeData.lng) {
        handleFindShops(geocodeData.lat, geocodeData.lng);
      } else {
        alert('Could not find that location. Please try again.');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      alert('Error finding location. Please try again.');
    }
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} style={{ 
            color: i < fullStars ? '#fbbf24' : (i === fullStars && hasHalfStar ? '#fbbf24' : '#1e293b'), 
            fontSize: '14px' 
          }}>
            {i < fullStars ? '★' : (i === fullStars && hasHalfStar ? '½' : '☆')}
          </span>
        ))}
        <span style={styles.ratingNum}>{rating.toFixed(1)}</span>
        <span style={styles.reviewCount}>({rating ? 'based on reviews' : 'No reviews yet'})</span>
      </div>
    );
  };

  const formatDistance = (km: number) => {
    if (km < 1) {
      return `${Math.round(km * 1000)} m`;
    }
    return `${km.toFixed(1)} km`;
  };

  const getPhotoUrl = (photoRef: string) => {
    return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${photoRef}&key=${process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY}`;
  };

  const getDirectionsUrl = (lat: number, lng: number) => {
    if (userLocation) {
      return `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${lat},${lng}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  };

  return (
    <div style={styles.container}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 15px rgba(99,102,241,0.3); }
          50% { box-shadow: 0 0 35px rgba(99,102,241,0.6); }
        }

        * { box-sizing: border-box; }

        .location-input:focus {
          outline: none;
          border-color: rgba(99,102,241,0.55) !important;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.12), 0 0 20px rgba(99,102,241,0.08);
        }

        .location-btn, .search-btn {
          transition: all 0.3s ease;
        }
        .location-btn:hover, .search-btn:hover {
          transform: translateY(-2px);
        }

        .shop-card {
          animation: fadeInUp 0.4s ease forwards;
          backdrop-filter: blur(12px);
        }

        .call-btn, .dir-btn {
          transition: all 0.25s ease;
        }
        .call-btn:hover, .dir-btn:hover {
          transform: translateY(-1px);
        }

        .orb {
          position: fixed;
          border-radius: 50%;
          pointer-events: none;
          z-index: 0;
        }
      `}</style>

      <div className="orb" style={{ width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(99,102,241,0.16) 0%, transparent 70%)', top: '-100px', right: '-100px' }} />
      <div className="orb" style={{ width: '350px', height: '350px', background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)', bottom: '-50px', left: '-50px' }} />

      <div style={styles.inner}>
        <Link href="/" style={styles.backLink}>← Back to Home</Link>

        <div style={styles.header}>
          <div style={styles.iconWrap}>
            <ThreeDIcon name="shop" size={38} />
          </div>
          <span style={styles.sectionLabel}>NEARBY SHOPS</span>
          <h1 style={styles.title}>
            Find Repair <span style={styles.gradientText}>Shops Near You</span>
          </h1>
          <p style={styles.subtitle}>
            Get your device fixed by trusted professionals in your area — rated, reviewed, and ready to help.
          </p>
        </div>

        <div style={styles.searchCard}>
          <p style={styles.searchCardLabel}>
            <ThreeDIcon name="location" size={16} float={false} />
            Enter your location
          </p>
          <input
            type="text"
            className="location-input"
            placeholder="City, zip code, or neighborhood..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            style={styles.locationInput}
          />
          <button className="location-btn" onClick={getCurrentLocation} style={styles.locationBtn}>
            <ThreeDIcon name="location" size={18} float={false} />
            Use My Current Location
          </button>
          <button className="search-btn" onClick={handleManualSearch} style={styles.searchBtn}>
            <ThreeDIcon name="search" size={18} float={false} />
            Find Repair Shops
          </button>
        </div>

        {loading && (
          <div style={styles.loadingContainer}>
            <div style={styles.spinner} />
            <p style={styles.loadingText}>Finding repair shops near you...</p>
            <p style={styles.loadingHint}>Scanning your area for trusted technicians</p>
          </div>
        )}

        {shops.length > 0 && !loading && (
          <div style={styles.shopsList}>
            <div style={styles.shopsHeader}>
              <div style={styles.shopsHeaderLeft}>
                <h3 style={styles.shopsTitle}>Repair Shops Near You</h3>
                <p style={styles.shopsSubtitle}>Sorted by distance · Best rated first</p>
              </div>
              <span style={styles.shopCount}>{shops.length} shops found</span>
            </div>

            {shops.map((shop, idx) => (
              <div key={shop.id} className="shop-card" style={{ ...styles.shopCard, animationDelay: `${idx * 0.08}s` }}>
                <div style={styles.shopHeader}>
                  <div style={{ flex: 1 }}>
                    <h4 style={styles.shopName}>{shop.name}</h4>
                    <div style={styles.shopRating}>
                      {renderStars(shop.rating)}
                    </div>
                  </div>
                  <div style={styles.distanceBadge}>
                    <span style={styles.distanceIcon}>
                      <ThreeDIcon name="location" size={16} float={false} />
                    </span>
                    <span style={styles.distanceText}>{formatDistance(shop.distance)}</span>
                  </div>
                </div>

                <div style={styles.shopMeta}>
                  <div style={styles.metaItem}>
                    <span style={styles.metaIcon}>
                      <ThreeDIcon name="home" size={16} float={false} />
                    </span>
                    <span style={styles.metaText}>{shop.address}</span>
                  </div>
                  {shop.phone && (
                    <div style={styles.metaItem}>
                      <span style={styles.metaIcon}>
                        <ThreeDIcon name="phone" size={16} float={false} />
                      </span>
                      <span style={styles.metaText}>{shop.phone}</span>
                    </div>
                  )}
                  <div style={styles.metaItem}>
                    <span style={styles.metaIcon}>
                      <ThreeDIcon name="clock" size={16} float={false} />
                    </span>
                    <span style={styles.metaText}>
                      {shop.isOpen ? 'Open now' : 'Closed'}
                    </span>
                    {shop.isOpen && <span style={styles.openBadge}>Open</span>}
                  </div>
                </div>

                {shop.hours.length > 0 && (
                  <div style={styles.hoursPreview}>
                    <span style={styles.hoursLabel}>Hours today:</span>
                    <span style={styles.hoursText}>{shop.hours[0]}</span>
                  </div>
                )}

                <div style={styles.shopDivider} />

                <div style={styles.shopActions}>
                  {shop.phone && (
                    <a href={`tel:${shop.phone}`} style={{ textDecoration: 'none', flex: 1 }}>
                      <button className="call-btn" style={styles.callBtn}>
                        <ThreeDIcon name="phone" size={18} float={false} />
                        Call Now
                      </button>
                    </a>
                  )}
                  <a href={getDirectionsUrl(shop.location.lat, shop.location.lng)} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', flex: 1 }}>
                    <button className="dir-btn" style={styles.dirBtn}>
                      <ThreeDIcon name="map" size={18} float={false} />
                      Get Directions
                    </button>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {searched && shops.length === 0 && !loading && (
          <div style={styles.emptyState}>
            <ThreeDIcon name="search" size={54} />
            <p style={styles.emptyTitle}>No shops found nearby</p>
            <p style={styles.emptyText}>Try expanding your search area or check back later.</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(160deg, #0a0a1a 0%, #0d0d2b 40%, #0a1628 100%)',
    padding: '60px 20px',
    position: 'relative',
    fontFamily: "'DM Sans', sans-serif",
  },
  inner: {
    maxWidth: '860px',
    margin: '0 auto',
    position: 'relative',
    zIndex: 1,
  },
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    marginBottom: '28px',
    color: '#64748b',
    textDecoration: 'none',
    fontSize: '14px',
    padding: '7px 14px',
    borderRadius: '10px',
    border: '1px solid rgba(99,102,241,0.15)',
    background: 'rgba(99,102,241,0.05)',
    transition: 'all 0.25s ease',
  },
  header: {
    textAlign: 'center',
    marginBottom: '36px',
  },
  iconWrap: {
    width: '64px',
    height: '64px',
    borderRadius: '18px',
    background: 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.15))',
    border: '1px solid rgba(99,102,241,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 14px',
    animation: 'pulse-glow 3s infinite',
  },
  sectionLabel: {
    display: 'inline-block',
    fontSize: '10px',
    fontWeight: '600',
    letterSpacing: '2px',
    color: '#6366f1',
    padding: '5px 12px',
    background: 'rgba(99,102,241,0.1)',
    borderRadius: '50px',
    border: '1px solid rgba(99,102,241,0.2)',
    marginBottom: '12px',
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '42px',
    fontWeight: '800',
    color: '#f1f5f9',
    marginBottom: '12px',
    letterSpacing: '-0.5px',
    lineHeight: '1.15',
  },
  gradientText: {
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #06b6d4 100%)',
    backgroundSize: '200% auto',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    animation: 'shimmer 4s linear infinite',
  },
  subtitle: {
    fontSize: '15px',
    color: '#64748b',
    lineHeight: '1.7',
    maxWidth: '540px',
    margin: '0 auto',
  },
  searchCard: {
    background: 'rgba(255,255,255,0.03)',
    backdropFilter: 'blur(24px)',
    borderRadius: '24px',
    padding: '28px 32px',
    border: '1px solid rgba(99,102,241,0.18)',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    marginBottom: '24px',
  },
  searchCardLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    fontWeight: '600',
    color: '#475569',
    letterSpacing: '0.3px',
    marginBottom: '12px',
  },
  locationInput: {
    width: '100%',
    padding: '14px 16px',
    fontSize: '14px',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: '13px',
    marginBottom: '10px',
    background: 'rgba(255,255,255,0.04)',
    color: '#e2e8f0',
    fontFamily: "'DM Sans', sans-serif",
    transition: 'all 0.25s ease',
  },
  locationBtn: {
    width: '100%',
    padding: '13px',
    background: 'rgba(99,102,241,0.08)',
    border: '1px solid rgba(99,102,241,0.25)',
    borderRadius: '12px',
    marginBottom: '10px',
    cursor: 'pointer',
    fontWeight: '500',
    fontSize: '14px',
    color: '#94a3b8',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  searchBtn: {
    width: '100%',
    padding: '14px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: 'white',
    border: 'none',
    borderRadius: '13px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 8px 25px rgba(99,102,241,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  loadingContainer: {
    textAlign: 'center',
    padding: '60px 20px',
  },
  spinner: {
    width: '48px',
    height: '48px',
    border: '3px solid rgba(99,102,241,0.15)',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto 16px',
  },
  loadingText: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: '6px',
  },
  loadingHint: {
    fontSize: '13px',
    color: '#475569',
  },
  shopsList: {
    marginTop: '8px',
  },
  shopsHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '20px',
    paddingBottom: '16px',
    borderBottom: '1px solid rgba(99,102,241,0.12)',
  },
  shopsHeaderLeft: {
    flex: 1,
  },
  shopsTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '20px',
    fontWeight: '700',
    color: '#f1f5f9',
    margin: 0,
    marginBottom: '4px',
  },
  shopsSubtitle: {
    fontSize: '12px',
    color: '#475569',
  },
  shopCount: {
    fontSize: '12px',
    color: '#6366f1',
    fontWeight: '600',
    padding: '5px 12px',
    background: 'rgba(99,102,241,0.1)',
    borderRadius: '50px',
    border: '1px solid rgba(99,102,241,0.2)',
  },
  shopCard: {
    padding: '24px',
    marginBottom: '16px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '20px',
    border: '1px solid rgba(99,102,241,0.12)',
    transition: 'all 0.3s ease',
  },
  shopHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '14px',
    gap: '12px',
  },
  shopName: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '18px',
    fontWeight: '700',
    color: '#f1f5f9',
    margin: 0,
    marginBottom: '6px',
  },
  shopRating: {
    display: 'flex',
    alignItems: 'center',
    gap: '2px',
  },
  ratingNum: {
    fontSize: '13px',
    color: '#fbbf24',
    fontWeight: '600',
    marginLeft: '6px',
  },
  reviewCount: {
    fontSize: '11px',
    color: '#475569',
    marginLeft: '4px',
  },
  distanceBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '6px 12px',
    background: 'rgba(6,182,212,0.08)',
    border: '1px solid rgba(6,182,212,0.2)',
    borderRadius: '50px',
    flexShrink: 0,
  },
  distanceIcon: {
    display: 'inline-flex',
    alignItems: 'center',
  },
  distanceText: {
    fontSize: '12px',
    color: '#06b6d4',
    fontWeight: '600',
  },
  shopMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginBottom: '12px',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  metaIcon: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
  },
  metaText: {
    fontSize: '13px',
    color: '#64748b',
    lineHeight: '1.4',
  },
  openBadge: {
    fontSize: '10px',
    fontWeight: '700',
    padding: '2px 8px',
    background: 'rgba(16,185,129,0.12)',
    border: '1px solid rgba(16,185,129,0.25)',
    borderRadius: '50px',
    color: '#34d399',
    marginLeft: '4px',
  },
  hoursPreview: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '16px',
    padding: '8px 12px',
    background: 'rgba(99,102,241,0.04)',
    borderRadius: '10px',
  },
  hoursLabel: {
    fontSize: '11px',
    color: '#475569',
    fontWeight: '600',
  },
  hoursText: {
    fontSize: '11px',
    color: '#818cf8',
  },
  shopDivider: {
    height: '1px',
    background: 'rgba(99,102,241,0.1)',
    marginBottom: '14px',
  },
  shopActions: {
    display: 'flex',
    gap: '10px',
  },
  callBtn: {
    width: '100%',
    padding: '10px',
    background: 'rgba(99,102,241,0.08)',
    border: '1px solid rgba(99,102,241,0.25)',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '13px',
    color: '#a5b4fc',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  dirBtn: {
    width: '100%',
    padding: '10px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
    boxShadow: '0 4px 12px rgba(99,102,241,0.25)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '80px 20px',
    background: 'rgba(255,255,255,0.02)',
    borderRadius: '24px',
    border: '1px solid rgba(99,102,241,0.1)',
    marginTop: '16px',
  },
  emptyTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '20px',
    fontWeight: '700',
    color: '#475569',
    marginTop: '16px',
    marginBottom: '8px',
  },
  emptyText: {
    fontSize: '14px',
    color: '#334155',
  },
};
