'use client';

import ThreeDIcon from '@/components/ThreeDIcon';

interface SolutionCardProps {
  title: string;
  steps: string[];
  timeEstimate: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tools: string[];
}

export default function SolutionCard({
  title,
  steps,
  timeEstimate,
  difficulty,
  tools,
}: SolutionCardProps) {
  const difficultyColors = {
    Easy: '#10b981',
    Medium: '#f59e0b',
    Hard: '#ef4444',
  };

  return (
    <div style={styles.card} className="glass-card">
      <h3 style={styles.title}>{title}</h3>

      <div style={styles.meta}>
        <span style={styles.badge}>
          <ThreeDIcon name="clock" size={16} float={false} />
          {timeEstimate}
        </span>
        <span
          style={{
            ...styles.badge,
            background: difficultyColors[difficulty] + '20',
            color: difficultyColors[difficulty],
          }}
        >
          <ThreeDIcon
            name={difficulty === 'Easy' ? 'tool' : difficulty === 'Medium' ? 'chart' : 'warning'}
            size={16}
            float={false}
          />
          {difficulty}
        </span>
      </div>

      <div style={styles.toolsSection}>
        <strong style={styles.sectionTitle}>
          <ThreeDIcon name="tool" size={18} float={false} />
          Tools Needed:
        </strong>
        <div style={styles.toolsList}>
          {tools.map((tool, i) => (
            <span key={i} style={styles.tool}>{tool}</span>
          ))}
        </div>
      </div>

      <div style={styles.stepsSection}>
        <strong style={styles.sectionTitle}>
          <ThreeDIcon name="book" size={18} float={false} />
          Step-by-Step:
        </strong>
        <ol style={styles.stepsList}>
          {steps.map((step, i) => (
            <li key={i} style={styles.step}>{step}</li>
          ))}
        </ol>
      </div>

      <button style={styles.button}>
        Get Parts & Tools →
      </button>
    </div>
  );
}

const styles = {
  card: {
    padding: '24px',
    borderRadius: '20px',
    background: 'rgba(255, 245, 235, 0.6)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(139, 90, 43, 0.15)',
    marginBottom: '20px',
  },
  title: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#2C1810',
    marginBottom: '12px',
  },
  meta: {
    display: 'flex',
    gap: '12px',
    marginBottom: '16px',
    flexWrap: 'wrap' as const,
  },
  badge: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    background: 'rgba(139, 90, 43, 0.1)',
    color: '#8B5A2B',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
  },
  sectionTitle: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
  },
  toolsSection: {
    marginBottom: '16px',
  },
  toolsList: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: '8px',
    marginTop: '8px',
  },
  tool: {
    padding: '4px 12px',
    background: 'rgba(139, 90, 43, 0.1)',
    borderRadius: '20px',
    fontSize: '12px',
    color: '#8B5A2B',
  },
  stepsSection: {
    marginBottom: '20px',
  },
  stepsList: {
    marginTop: '8px',
    paddingLeft: '20px',
  },
  step: {
    marginBottom: '8px',
    fontSize: '14px',
    color: '#5A3A1A',
  },
  button: {
    width: '100%',
    padding: '12px',
    background: 'linear-gradient(135deg, #8B5A2B 0%, #E6B17E 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
};
