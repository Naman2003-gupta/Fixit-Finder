'use client';

import Link from 'next/link';
import ThreeDIcon from '@/components/ThreeDIcon';
import { useTheme } from '@/context/ThemeContext';

export default function Footer() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <footer style={{ 
      ...styles.footer, 
      background: isDark 
        ? 'linear-gradient(180deg, rgba(10,10,26,0) 0%, #07071a 8%)' 
        : 'linear-gradient(180deg, rgba(0,0,0,0) 0%, #e0e0e0 8%)',
      borderTop: `1px solid ${isDark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.2)'}`
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');

        .footer-link {
          text-decoration: none;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.25s ease;
          padding: 4px 0;
          display: inline-block;
          color: ${isDark ? '#64748b' : '#5a6e8a'};
        }
        .footer-link:hover {
          color: ${isDark ? '#a5b4fc' : '#6366f1'};
          transform: translateX(4px);
        }
        .social-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: ${isDark ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.1)'};
          border: 1px solid ${isDark ? 'rgba(99,102,241,0.18)' : 'rgba(99,102,241,0.25)'};
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          text-decoration: none;
          transition: all 0.25s ease;
          cursor: pointer;
          color: ${isDark ? '#64748b' : '#5a6e8a'};
        }
        .social-icon:hover {
          background: ${isDark ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.2)'};
          border-color: rgba(99,102,241,0.4);
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(99,102,241,0.25);
          color: ${isDark ? '#a5b4fc' : '#6366f1'};
        }
        .newsletter-input:focus {
          outline: none;
          border-color: rgba(99,102,241,0.5) !important;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
        }
        .subscribe-btn {
          transition: all 0.3s ease;
        }
        .subscribe-btn:hover {
          background: linear-gradient(135deg, #4f52e0, #7c3aed) !important;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(99,102,241,0.4) !important;
        }
      `}</style>

      <div style={{ 
        ...styles.topAccent, 
        background: `linear-gradient(90deg, transparent, rgba(99,102,241,0.5), rgba(139,92,246,0.5), rgba(6,182,212,0.3), transparent)` 
      }} />

      <div style={styles.container}>
        <div style={styles.grid}>

          {/* Brand column */}
          <div style={styles.brandCol}>
            <Link href="/" style={styles.logo}>
              <div style={{ 
                ...styles.logoIconWrap, 
                background: isDark 
                  ? 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.15))' 
                  : 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))'
              }}>
                <ThreeDIcon name="brand" size={28} />
              </div>
              <span style={{ 
                ...styles.logoText, 
                color: isDark ? '#f1f5f9' : '#0a0a1a' 
              }}>
                Fix<span style={styles.logoAccent}>It</span>Finder
              </span>
            </Link>
            <p style={{ 
              ...styles.description, 
              color: isDark ? '#475569' : '#5a6e8a' 
            }}>
              AI-powered repair solutions for all your devices. Fix it fast, find it near.
            </p>
            <div style={styles.social}>
              <a href="#" className="social-icon" aria-label="Repair guides">
                <ThreeDIcon name="book" size={24} />
              </a>
              <a href="#" className="social-icon" aria-label="Community">
                <ThreeDIcon name="chat" size={24} />
              </a>
              <a href="#" className="social-icon" aria-label="Camera tips">
                <ThreeDIcon name="camera" size={24} />
              </a>
              <a href="#" className="social-icon" aria-label="Professional network">
                <ThreeDIcon name="briefcase" size={24} />
              </a>
            </div>

            {/* Mini stats */}
            <div style={{ 
              ...styles.miniStats, 
              borderTop: `1px solid ${isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.2)'}` 
            }}>
              <div style={styles.miniStat}>
                <span style={{ 
                  ...styles.miniStatNum, 
                  background: 'linear-gradient(135deg, #6366f1, #06b6d4)' 
                }}>10K+</span>
                <span style={{ 
                  ...styles.miniStatLabel, 
                  color: isDark ? '#475569' : '#5a6e8a' 
                }}>Repairs</span>
              </div>
              <div style={{ 
                ...styles.miniStatDivider, 
                background: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.25)' 
              }} />
              <div style={styles.miniStat}>
                <span style={{ 
                  ...styles.miniStatNum, 
                  background: 'linear-gradient(135deg, #6366f1, #06b6d4)' 
                }}>98%</span>
                <span style={{ 
                  ...styles.miniStatLabel, 
                  color: isDark ? '#475569' : '#5a6e8a' 
                }}>Success</span>
              </div>
              <div style={{ 
                ...styles.miniStatDivider, 
                background: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.25)' 
              }} />
              <div style={styles.miniStat}>
                <span style={{ 
                  ...styles.miniStatNum, 
                  background: 'linear-gradient(135deg, #6366f1, #06b6d4)' 
                }}>24/7</span>
                <span style={{ 
                  ...styles.miniStatLabel, 
                  color: isDark ? '#475569' : '#5a6e8a' 
                }}>Support</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div style={styles.col}>
            <h4 style={{ 
              ...styles.colTitle, 
              color: isDark ? '#e2e8f0' : '#0a0a1a' 
            }}>Quick Links</h4>
            <div style={styles.linkList}>
              <Link href="/" className="footer-link">Home</Link>
              <Link href="/diagnose" className="footer-link">Diagnose</Link>
              <Link href="/shops" className="footer-link">Find Shops</Link>
              <Link href="/dashboard" className="footer-link">Dashboard</Link>
            </div>
          </div>

          {/* Support */}
          <div style={styles.col}>
            <h4 style={{ 
              ...styles.colTitle, 
              color: isDark ? '#e2e8f0' : '#0a0a1a' 
            }}>Support</h4>
            <div style={styles.linkList}>
              <a href="#" className="footer-link">Help Center</a>
              <a href="#" className="footer-link">Contact Us</a>
              <a href="#" className="footer-link">FAQs</a>
              <a href="#" className="footer-link">Privacy Policy</a>
            </div>
          </div>

          {/* Newsletter */}
          <div style={styles.col}>
            <h4 style={{ 
              ...styles.colTitle, 
              color: isDark ? '#e2e8f0' : '#0a0a1a' 
            }}>Stay Updated</h4>
            <p style={{ 
              ...styles.newsletterText, 
              color: isDark ? '#475569' : '#5a6e8a' 
            }}>Get repair tips and exclusive offers delivered to your inbox.</p>
            <div style={styles.newsletterForm}>
              <input
                type="email"
                placeholder="your@email.com"
                className="newsletter-input"
                style={{ 
                  ...styles.newsletterInput, 
                  background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)', 
                  color: isDark ? '#e2e8f0' : '#0a0a1a',
                  border: `1px solid ${isDark ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.3)'}`
                }}
              />
              <button className="subscribe-btn" style={styles.subscribeBtn}>
                Subscribe →
              </button>
            </div>
            <p style={{ 
              ...styles.newsletterHint, 
              color: isDark ? '#334155' : '#5a6e8a' 
            }}>No spam. Unsubscribe anytime.</p>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{ 
          ...styles.bottom, 
          borderTop: `1px solid ${isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.2)'}` 
        }}>
          <p style={{ 
            ...styles.copyright, 
            color: isDark ? '#334155' : '#5a6e8a' 
          }}>© 2024 FixItFinder. All rights reserved.</p>
          <div style={styles.bottomLinks}>
            <a href="#" className="footer-link" style={{ fontSize: '13px' }}>Terms</a>
            <span style={{ 
              ...styles.dot, 
              color: isDark ? '#334155' : '#5a6e8a' 
            }}>·</span>
            <a href="#" className="footer-link" style={{ fontSize: '13px' }}>Privacy</a>
            <span style={{ 
              ...styles.dot, 
              color: isDark ? '#334155' : '#5a6e8a' 
            }}>·</span>
            <a href="#" className="footer-link" style={{ fontSize: '13px' }}>Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

const styles: Record<string, React.CSSProperties> = {
  footer: {
    marginTop: '60px',
    position: 'relative',
    transition: 'all 0.3s ease',
  },
  topAccent: {
    height: '1px',
  },
  container: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '64px 28px 32px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1.6fr 1fr 1fr 1.6fr',
    gap: '48px',
    marginBottom: '48px',
  },
  brandCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  logo: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
    marginBottom: '4px',
  },
  logoIconWrap: {
    width: '34px',
    height: '34px',
    borderRadius: '9px',
    border: '1px solid rgba(99,102,241,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
  },
  logoText: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '22px',
    fontWeight: '800',
    letterSpacing: '-0.3px',
    transition: 'color 0.3s ease',
  },
  logoAccent: {
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  description: {
    fontSize: '14px',
    lineHeight: '1.7',
    fontFamily: "'DM Sans', sans-serif",
    transition: 'color 0.3s ease',
  },
  social: {
    display: 'flex',
    gap: '8px',
    marginTop: '4px',
  },
  miniStats: {
    display: 'flex',
    alignItems: 'center',
    gap: '0',
    marginTop: '8px',
    padding: '14px 0',
    transition: 'all 0.3s ease',
  },
  miniStat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    flex: 1,
  },
  miniStatNum: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '18px',
    fontWeight: '700',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '2px',
  },
  miniStatLabel: {
    fontSize: '11px',
    letterSpacing: '0.5px',
    transition: 'color 0.3s ease',
  },
  miniStatDivider: {
    width: '1px',
    height: '28px',
    transition: 'background 0.3s ease',
  },
  col: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  colTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '14px',
    fontWeight: '700',
    letterSpacing: '0.5px',
    marginBottom: '4px',
    transition: 'color 0.3s ease',
  },
  linkList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  newsletterText: {
    fontSize: '13px',
    lineHeight: '1.6',
    fontFamily: "'DM Sans', sans-serif",
    transition: 'color 0.3s ease',
  },
  newsletterForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  newsletterInput: {
    padding: '10px 14px',
    borderRadius: '10px',
    fontSize: '14px',
    fontFamily: "'DM Sans', sans-serif",
    transition: 'all 0.25s ease',
  },
  subscribeBtn: {
    padding: '10px 20px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    border: 'none',
    borderRadius: '10px',
    color: 'white',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    fontFamily: "'DM Sans', sans-serif",
    boxShadow: '0 4px 15px rgba(99,102,241,0.25)',
    letterSpacing: '0.2px',
  },
  newsletterHint: {
    fontSize: '11px',
    fontFamily: "'DM Sans', sans-serif",
    transition: 'color 0.3s ease',
  },
  bottom: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '28px',
    flexWrap: 'wrap',
    gap: '12px',
    transition: 'all 0.3s ease',
  },
  copyright: {
    fontSize: '13px',
    fontFamily: "'DM Sans', sans-serif",
    transition: 'color 0.3s ease',
  },
  bottomLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  dot: {
    fontSize: '13px',
    transition: 'color 0.3s ease',
  },
};
