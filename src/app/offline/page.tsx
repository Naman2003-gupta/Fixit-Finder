'use client';

import Link from 'next/link';
import ThreeDIcon from '@/components/ThreeDIcon';

export default function OfflinePage() {
  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.icon}>
          <ThreeDIcon name="signal" size={88} />
        </div>
        <h1 style={styles.title}>You're Offline</h1>
        <p style={styles.subtitle}>Don't worry! You can still access your saved repairs and guides.</p>

        <div style={styles.offlineFeatures}>
          <div style={styles.featureCard}>
            <ThreeDIcon name="smartphone" size={40} />
            <p>View saved diagnoses</p>
          </div>
          <div style={styles.featureCard}>
            <ThreeDIcon name="book" size={40} />
            <p>Access repair guides</p>
          </div>
          <div style={styles.featureCard}>
            <ThreeDIcon name="tool" size={40} />
            <p>Offline repair tips</p>
          </div>
        </div>

        <button onClick={() => window.location.reload()} style={styles.retryBtn}>
          Try Again
        </button>

        <Link href="/" style={styles.homeLink}>
          ← Go to Home
        </Link>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(160deg, #0a0a1a 0%, #0d0d2b 40%, #0a1628 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    fontFamily: "'DM Sans', sans-serif",
  },
  content: {
    textAlign: 'center',
    maxWidth: '500px',
  },
  icon: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '24px',
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '32px',
    fontWeight: '800',
    color: '#f1f5f9',
    marginBottom: '12px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#64748b',
    marginBottom: '32px',
  },
  offlineFeatures: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '16px',
    marginBottom: '32px',
  },
  featureCard: {
    padding: '20px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(99,102,241,0.15)',
    borderRadius: '16px',
    textAlign: 'center',
    display: 'grid',
    placeItems: 'center',
    gap: '10px',
  },
  retryBtn: {
    padding: '12px 32px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    border: 'none',
    borderRadius: '12px',
    color: 'white',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginBottom: '16px',
  },
  homeLink: {
    display: 'block',
    color: '#64748b',
    textDecoration: 'none',
    fontSize: '14px',
  },
};
