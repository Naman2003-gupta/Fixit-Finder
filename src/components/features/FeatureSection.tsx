'use client';

import ThreeDIcon from '@/components/ThreeDIcon';

interface Feature {
  icon: string;
  title: string;
  desc: string;
  color: string;
}

interface FeatureSectionProps {
  emoji: string;
  title: string;
  subtitle: string;
  features: Feature[];
}

export default function FeatureSection({ emoji, title, subtitle, features }: FeatureSectionProps) {
  return (
    <div style={styles.section}>
      <div style={styles.header}>
        <span style={styles.emoji}>
          <ThreeDIcon name={emoji} size={64} />
        </span>
        <h2 style={styles.title}>{title}</h2>
        <p style={styles.subtitle}>{subtitle}</p>
      </div>
      <div style={styles.grid}>
        {features.map((feature, idx) => (
          <div
            key={idx}
            style={{ ...styles.card, borderTop: `3px solid ${feature.color}` }}
            className="glass-card"
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
            }}
          >
            <div style={styles.icon}>
              <ThreeDIcon name={feature.icon} size={52} />
            </div>
            <h3 style={styles.featureTitle}>{feature.title}</h3>
            <p style={styles.desc}>{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  section: {
    padding: '60px 20px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center' as const,
    marginBottom: '48px',
  },
  emoji: {
    display: 'inline-flex',
    justifyContent: 'center',
    marginBottom: '16px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#2C1810',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#8B5A2B',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
  },
  card: {
    padding: '24px',
    borderRadius: '20px',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    background: 'rgba(255, 245, 235, 0.6)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(139, 90, 43, 0.15)',
  },
  icon: {
    display: 'inline-flex',
    marginBottom: '16px',
  },
  featureTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#2C1810',
    marginBottom: '8px',
  },
  desc: {
    fontSize: '13px',
    color: '#5A3A1A',
    lineHeight: '1.5',
  },
};
