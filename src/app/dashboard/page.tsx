// app/dashboard/page.tsx (updated)
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ThreeDIcon from '@/components/ThreeDIcon';

interface RepairStats {
  totalDiagnoses: number;
  devicesFixed: number;
  costSaved: number;
  repairsOverTime: { date: string; count: number }[];
  recentRepairs: any[];
  badges: string[];
  xp: number;
  sustainabilityScore: number;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<RepairStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user?.id) {
      fetchDashboardData();
    }
  }, [session]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner} />
        <p style={{ color: '#64748b', marginTop: '16px' }}>Loading your dashboard...</p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const user = session.user;
  const repairStats = stats || {
    totalDiagnoses: 0,
    devicesFixed: 0,
    costSaved: 0,
    repairsOverTime: [],
    recentRepairs: [],
    badges: [],
    xp: 0,
    sustainabilityScore: 0,
  };

  const statCards = [
    { icon: 'tool', number: repairStats.totalDiagnoses, label: 'Total Diagnoses', accent: '#6366f1' },
    { icon: 'success', number: repairStats.devicesFixed, label: 'Devices Fixed', accent: '#10b981' },
    { icon: 'chart', number: `₹${repairStats.costSaved.toLocaleString()}`, label: 'Money Saved', accent: '#06b6d4' },
    { icon: 'leaf', number: repairStats.sustainabilityScore, label: 'CO₂ Saved (kg)', accent: '#8b5cf6' },
  ];

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 15px rgba(99,102,241,0.25); }
          50% { box-shadow: 0 0 35px rgba(99,102,241,0.55); }
        }
      `}</style>

      <div style={styles.inner}>
        <Link href="/" style={styles.backLink}>← Back to Home</Link>

        <div style={styles.pageHeader}>
          <div style={styles.pageHeaderLeft}>
            <div style={styles.avatarWrap}>
              {user?.image ? (
                <img src={user.image} alt={user.name || 'User'} style={styles.avatar} />
              ) : (
                <ThreeDIcon name="user" size={34} />
              )}
            </div>
            <div>
              <span style={styles.sectionLabel}>WELCOME BACK</span>
              <h1 style={styles.title}>
                Hello, <span style={styles.gradientText}>{user?.name?.split(' ')[0] || 'User'}</span>
              </h1>
              <p style={styles.subtitle}>Your repair journey at a glance</p>
            </div>
          </div>
          <Link href="/diagnose" style={styles.newRepairBtn}>+ New Diagnosis</Link>
        </div>

        {/* XP and Badge Row */}
        <div style={styles.xpBar}>
          <div style={styles.xpInfo}>
            <span style={styles.xpIcon}>
              <ThreeDIcon name="trophy" size={34} />
            </span>
            <div>
              <p style={styles.xpLabel}>XP Points</p>
              <p style={styles.xpValue}>{repairStats.xp} XP</p>
            </div>
          </div>
          <div style={styles.badgePreview}>
            {repairStats.badges.slice(0, 3).map((badge, i) => (
              <div key={i} style={styles.badgeIcon}>
                <ThreeDIcon
                  name={badge === 'Rookie Fixer' ? 'tool' : badge === 'Repair Pro' ? 'lightning' : 'book'}
                  size={24}
                />
              </div>
            ))}
            {repairStats.badges.length > 3 && (
              <div style={styles.badgeMore}>+{repairStats.badges.length - 3}</div>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div style={styles.statsGrid}>
          {statCards.map((stat, idx) => (
            <div key={idx} className="stat-card" style={{ ...styles.statCard, animationDelay: `${idx * 0.07}s` }}>
              <div style={{ ...styles.statIconWrap, boxShadow: `0 0 20px ${stat.accent}22` }}>
                <ThreeDIcon name={stat.icon} size={32} accent={stat.accent} />
              </div>
              <div>
                <h3 style={{ ...styles.statNumber, color: stat.accent }}>{stat.number}</h3>
                <p style={styles.statLabel}>{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Activity Bar */}
        <div style={styles.activityBar}>
          <div style={styles.activityItem}>
            <div style={{ ...styles.activityDot, background: '#10b981' }} />
            <span style={styles.activityText}>{repairStats.devicesFixed} devices fixed this month</span>
          </div>
          <div style={styles.activityDivider} />
          <div style={styles.activityItem}>
            <div style={{ ...styles.activityDot, background: '#6366f1' }} />
            <span style={styles.activityText}>AI assisted in all diagnoses</span>
          </div>
        </div>

        {/* Recent Repairs */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Recent Repairs</h2>
            <button style={styles.viewAllBtn}>View All →</button>
          </div>
          <div style={styles.repairsList}>
            {repairStats.recentRepairs.length > 0 ? (
              repairStats.recentRepairs.map((repair, idx) => (
                <div key={repair.id} className="repair-card" style={{ ...styles.repairCard, animationDelay: `${idx * 0.08 + 0.2}s` }}>
                  <div style={styles.repairIconWrap}>
                    <ThreeDIcon
                      name={repair.deviceType === 'laptop' ? 'laptop' : repair.deviceType === 'smartphone' ? 'smartphone' : 'tool'}
                      size={30}
                    />
                  </div>
                  <div style={styles.repairInfo}>
                    <h4 style={styles.repairDevice}>{repair.deviceModel || repair.deviceType}</h4>
                    <p style={styles.repairIssue}>{repair.issue}</p>
                  </div>
                  <div style={styles.repairMeta}>
                    <span style={styles.repairDate}>{new Date(repair.createdAt).toLocaleDateString()}</span>
                    <span style={{
                      ...styles.repairStatus,
                      background: repair.status === 'fixed' ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)',
                      color: repair.status === 'fixed' ? '#34d399' : '#fbbf24',
                    }}>
                      {repair.status === 'fixed' ? '✓ Fixed' : '⟳ In Progress'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div style={styles.emptyRepairs}>
                <p>No repairs yet. Start your first diagnosis!</p>
                <Link href="/diagnose" style={styles.startDiagnosisBtn}>Start Diagnosing →</Link>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Quick Actions</h2>
          </div>
          <div style={styles.actionsGrid}>
            <Link href="/diagnose" style={styles.actionCard}>
              <div style={styles.actionIconWrap}>
                <ThreeDIcon name="search" size={34} />
              </div>
              <span>New Diagnosis</span>
            </Link>
            <Link href="/shops" style={styles.actionCard}>
              <div style={styles.actionIconWrap}>
                <ThreeDIcon name="shop" size={34} />
              </div>
              <span>Find Shops</span>
            </Link>
            <Link href="/community" style={styles.actionCard}>
              <div style={styles.actionIconWrap}>
                <ThreeDIcon name="chat" size={34} />
              </div>
              <span>Community</span>
            </Link>
            <Link href="/parts" style={styles.actionCard}>
              <div style={styles.actionIconWrap}>
                <ThreeDIcon name="cart" size={34} />
              </div>
              <span>Parts Store</span>
            </Link>
          </div>
        </div>

        {/* Sustainability CTA */}
        <div style={styles.sustainabilityBanner}>
          <div style={styles.sustainabilityOrb} />
          <div style={styles.sustainabilityContent}>
            <h3 style={styles.sustainabilityTitle}>
              <ThreeDIcon name="leaf" size={28} />
              You've saved {repairStats.sustainabilityScore} kg of CO₂!
            </h3>
            <p style={styles.sustainabilityText}>By repairing instead of buying new, you're helping the planet. Keep going!</p>
          </div>
          <Link href="/e-waste" style={styles.sustainabilityBtn}>Learn More →</Link>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(160deg, #0a0a1a 0%, #0d0d2b 40%, #0a1628 100%)',
    padding: '60px 20px',
    fontFamily: "'DM Sans', sans-serif",
  },
  inner: {
    maxWidth: '1020px',
    margin: '0 auto',
    position: 'relative',
    zIndex: 1,
  },
  loadingContainer: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(160deg, #0a0a1a 0%, #0d0d2b 40%, #0a1628 100%)',
  },
  spinner: {
    width: '48px',
    height: '48px',
    border: '3px solid rgba(99,102,241,0.15)',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    marginBottom: '32px',
    color: '#64748b',
    textDecoration: 'none',
    fontSize: '14px',
    padding: '7px 14px',
    borderRadius: '10px',
    border: '1px solid rgba(99,102,241,0.15)',
    background: 'rgba(99,102,241,0.05)',
    transition: 'all 0.25s ease',
  },
  pageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '36px',
    gap: '20px',
    flexWrap: 'wrap',
  },
  pageHeaderLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  avatarWrap: {
    width: '64px',
    height: '64px',
    borderRadius: '18px',
    background: 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.15))',
    border: '1px solid rgba(99,102,241,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  sectionLabel: {
    display: 'block',
    fontSize: '10px',
    fontWeight: '700',
    letterSpacing: '2px',
    color: '#6366f1',
    marginBottom: '6px',
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '36px',
    fontWeight: '800',
    color: '#f1f5f9',
    letterSpacing: '-0.5px',
    lineHeight: '1.15',
    marginBottom: '6px',
  },
  gradientText: {
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #06b6d4 100%)',
    backgroundSize: '200% auto',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    animation: 'shimmer 4s linear infinite',
  },
  subtitle: {
    fontSize: '14px',
    color: '#64748b',
  },
  newRepairBtn: {
    padding: '10px 22px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '11px',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'all 0.3s ease',
    boxShadow: '0 6px 20px rgba(99,102,241,0.3)',
    whiteSpace: 'nowrap',
  },
  xpBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(99,102,241,0.12)',
    borderRadius: '16px',
    marginBottom: '24px',
  },
  xpInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  xpIcon: {
    display: 'inline-flex',
    alignItems: 'center',
  },
  xpLabel: {
    fontSize: '11px',
    color: '#64748b',
    marginBottom: '2px',
  },
  xpValue: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#fbbf24',
  },
  badgePreview: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  badgeIcon: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'rgba(99,102,241,0.1)',
    border: '1px solid rgba(99,102,241,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
  },
  badgeMore: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'rgba(99,102,241,0.08)',
    border: '1px solid rgba(99,102,241,0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    color: '#64748b',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '20px',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '22px 20px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '18px',
    border: '1px solid rgba(99,102,241,0.12)',
    backdropFilter: 'blur(12px)',
    transition: 'all 0.3s ease',
  },
  statIconWrap: {
    width: '52px',
    height: '52px',
    borderRadius: '14px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(99,102,241,0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  statNumber: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '26px',
    fontWeight: '800',
    margin: 0,
    marginBottom: '2px',
    letterSpacing: '-0.5px',
  },
  statLabel: {
    fontSize: '12px',
    color: '#475569',
    margin: 0,
    fontWeight: '500',
  },
  activityBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '0',
    padding: '14px 20px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(99,102,241,0.1)',
    borderRadius: '14px',
    marginBottom: '36px',
    flexWrap: 'wrap',
    rowGap: '10px',
  },
  activityItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: 1,
    minWidth: '180px',
  },
  activityDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  activityText: {
    fontSize: '12px',
    color: '#64748b',
    fontWeight: '500',
  },
  activityDivider: {
    width: '1px',
    height: '20px',
    background: 'rgba(99,102,241,0.12)',
    margin: '0 16px',
    flexShrink: 0,
  },
  section: {
    marginBottom: '36px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    paddingBottom: '14px',
    borderBottom: '1px solid rgba(99,102,241,0.1)',
  },
  sectionTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '18px',
    fontWeight: '700',
    color: '#e2e8f0',
    margin: 0,
  },
  viewAllBtn: {
    background: 'none',
    border: 'none',
    color: '#6366f1',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: '8px',
  },
  repairsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  repairCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '18px 20px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '16px',
    border: '1px solid rgba(99,102,241,0.1)',
    transition: 'all 0.3s ease',
  },
  repairIconWrap: {
    width: '46px',
    height: '46px',
    borderRadius: '12px',
    background: 'rgba(99,102,241,0.1)',
    border: '1px solid rgba(99,102,241,0.18)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  repairInfo: {
    flex: 1,
    minWidth: 0,
  },
  repairDevice: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '15px',
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: '3px',
  },
  repairIssue: {
    fontSize: '13px',
    color: '#64748b',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  repairMeta: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '6px',
    flexShrink: 0,
  },
  repairDate: {
    fontSize: '11px',
    color: '#334155',
    fontWeight: '500',
  },
  repairStatus: {
    padding: '4px 10px',
    borderRadius: '50px',
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '0.3px',
  },
  emptyRepairs: {
    textAlign: 'center',
    padding: '40px',
    color: '#64748b',
  },
  startDiagnosisBtn: {
    display: 'inline-block',
    marginTop: '12px',
    padding: '8px 20px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: '600',
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '14px',
  },
  actionCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
    padding: '24px 16px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(99,102,241,0.12)',
    borderRadius: '16px',
    textDecoration: 'none',
    color: '#94a3b8',
    transition: 'all 0.3s ease',
  },
  actionIconWrap: {
    width: '52px',
    height: '52px',
    borderRadius: '14px',
    background: 'rgba(99,102,241,0.1)',
    border: '1px solid rgba(99,102,241,0.18)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
  },
  sustainabilityBanner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '20px',
    padding: '28px 32px',
    background: 'rgba(16,185,129,0.08)',
    border: '1px solid rgba(16,185,129,0.2)',
    borderRadius: '20px',
    position: 'relative',
    overflow: 'hidden',
    flexWrap: 'wrap',
  },
  sustainabilityOrb: {
    position: 'absolute',
    width: '300px',
    height: '300px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)',
    right: '-80px',
    top: '-80px',
    pointerEvents: 'none',
  },
  sustainabilityContent: {
    flex: 1,
    minWidth: '220px',
    position: 'relative',
    zIndex: 1,
  },
  sustainabilityTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '18px',
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: '6px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  sustainabilityText: {
    fontSize: '13px',
    color: '#64748b',
    lineHeight: '1.5',
  },
  sustainabilityBtn: {
    padding: '10px 24px',
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '11px',
    fontWeight: '600',
    fontSize: '13px',
    transition: 'all 0.3s ease',
    position: 'relative',
    zIndex: 1,
  },
};
