'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ThreeDIcon from '@/components/ThreeDIcon';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });
      if (!result?.error) {
        router.push('/dashboard');
      } else {
        setError('Login failed after signup');
        setLoading(false);
      }
    } else {
      setError(data.error || 'Something went wrong');
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    signIn('google', { callbackUrl: '/dashboard' });
  };

  return (
    <div style={styles.container}>
      <div style={styles.glassCard}>
        <Link href="/" style={styles.backLink}>← Back to Home</Link>
        
        <div style={styles.iconWrap}>
          <ThreeDIcon name="brand" size={56} />
        </div>
        
        <h1 style={styles.title}>Create Account</h1>
        <p style={styles.subtitle}>Join FixItFinder and start fixing smarter</p>

        {error && (
          <div style={styles.errorAlert}>
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={styles.input}
            required
          />
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
            required
          />
          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <div style={styles.divider}>
          <span style={styles.dividerLine} />
          <span style={styles.dividerText}>or</span>
          <span style={styles.dividerLine} />
        </div>

        <button onClick={handleGoogleSignIn} style={styles.googleBtn}>
          <span>G</span> Continue with Google
        </button>

        <p style={styles.footerText}>
          Already have an account?{' '}
          <Link href="/auth/login" style={styles.link}>
            Sign in
          </Link>
        </p>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(99,102,241,0.3); }
          50% { box-shadow: 0 0 40px rgba(99,102,241,0.6); }
        }
      `}</style>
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
  glassCard: {
    background: 'rgba(255,255,255,0.03)',
    backdropFilter: 'blur(24px)',
    borderRadius: '32px',
    padding: '48px 40px',
    border: '1px solid rgba(99,102,241,0.2)',
    boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
    width: '100%',
    maxWidth: '440px',
    animation: 'fadeInUp 0.5s ease',
  },
  backLink: {
    display: 'inline-block',
    color: '#64748b',
    textDecoration: 'none',
    fontSize: '14px',
    marginBottom: '32px',
    fontFamily: "'DM Sans', sans-serif",
  },
  iconWrap: {
    width: '80px',
    height: '80px',
    borderRadius: '24px',
    background: 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.15))',
    border: '1px solid rgba(99,102,241,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px',
    animation: 'pulse-glow 3s infinite',
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '32px',
    fontWeight: '800',
    color: '#f1f5f9',
    textAlign: 'center',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#64748b',
    textAlign: 'center',
    marginBottom: '32px',
  },
  errorAlert: {
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.25)',
    borderRadius: '12px',
    padding: '12px 16px',
    color: '#f87171',
    fontSize: '14px',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '24px',
  },
  input: {
    padding: '14px 16px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: '12px',
    color: '#f1f5f9',
    fontSize: '14px',
    fontFamily: "'DM Sans', sans-serif",
    transition: 'all 0.3s ease',
  },
  submitBtn: {
    padding: '14px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    border: 'none',
    borderRadius: '12px',
    color: 'white',
    fontSize: '15px',
    fontWeight: '600',
    fontFamily: "'DM Sans', sans-serif",
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 8px 24px rgba(99,102,241,0.3)',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '24px',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    background: 'rgba(99,102,241,0.15)',
  },
  dividerText: {
    fontSize: '12px',
    color: '#475569',
  },
  googleBtn: {
    width: '100%',
    padding: '12px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(99,102,241,0.25)',
    borderRadius: '12px',
    color: '#e2e8f0',
    fontSize: '14px',
    fontWeight: '500',
    fontFamily: "'DM Sans', sans-serif",
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    transition: 'all 0.3s ease',
  },
  footerText: {
    fontSize: '13px',
    color: '#64748b',
    textAlign: 'center',
    marginTop: '24px',
  },
  link: {
    color: '#6366f1',
    textDecoration: 'none',
    fontWeight: '600',
  },
};
