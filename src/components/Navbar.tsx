'use client';

import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signIn, signOut, useSession } from 'next-auth/react';
import ThreeDIcon from '@/components/ThreeDIcon';
import { useTheme } from '@/context/ThemeContext';
import styles from './Navbar.module.css';

type NavItem = {
  href: string;
  label: string;
};

const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/diagnose', label: 'Diagnose' },
  { href: '/shops', label: 'Shops' },
  { href: '/community', label: 'Community' },
  { href: '/dashboard', label: 'Dashboard' },
];

type ThemeVars = CSSProperties & Record<string, string>;

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const { theme, toggleTheme } = useTheme();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthDropdownOpen, setIsAuthDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const isAuthenticated = status === 'authenticated';
  const user = session?.user;
  const isDark = theme === 'dark';

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsAuthDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setIsAuthDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const guestCredentials = {
    email: 'guest@fixitfinder.com',
    password: 'guest123',
  };

  const handleGuestLogin = async () => {
    const result = await signIn('credentials', {
      email: guestCredentials.email,
      password: guestCredentials.password,
      redirect: false,
    });

    if (result?.error) {
      alert('Guest login failed. Please try again in a moment.');
      return;
    }

    setIsAuthDropdownOpen(false);
    setIsMenuOpen(false);
    router.push('/dashboard');
  };

  const toggleAuthDropdown = () => {
    setIsAuthDropdownOpen((current) => !current);
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen((current) => !current);
    setIsAuthDropdownOpen(false);
  };

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const themeVars: ThemeVars = isDark
    ? {
        '--nav-bg': 'rgba(8, 15, 29, 0.68)',
        '--nav-bg-strong': 'rgba(8, 15, 29, 0.84)',
        '--nav-border': 'rgba(148, 163, 184, 0.14)',
        '--nav-border-strong': 'rgba(129, 140, 248, 0.24)',
        '--nav-sheen': 'rgba(125, 211, 252, 0.16)',
        '--nav-sheen-strong': 'rgba(125, 211, 252, 0.22)',
        '--nav-shadow': '0 18px 44px rgba(2, 6, 23, 0.14)',
        '--nav-shadow-strong': '0 30px 72px rgba(2, 6, 23, 0.26)',
        '--nav-title': '#f8fbff',
        '--nav-link': '#d7e2f1',
        '--nav-muted': '#8ea2bc',
        '--nav-accent': '#7dd3fc',
        '--nav-accent-strong': '#818cf8',
        '--nav-control-bg': 'rgba(255, 255, 255, 0.07)',
        '--nav-control-border': 'rgba(255, 255, 255, 0.12)',
        '--dropdown-bg': 'rgba(8, 15, 29, 0.9)',
        '--nav-divider': 'rgba(148, 163, 184, 0.15)',
      }
    : {
        '--nav-bg': 'rgba(244, 249, 255, 0.7)',
        '--nav-bg-strong': 'rgba(244, 249, 255, 0.88)',
        '--nav-border': 'rgba(67, 56, 202, 0.12)',
        '--nav-border-strong': 'rgba(67, 56, 202, 0.2)',
        '--nav-sheen': 'rgba(96, 165, 250, 0.12)',
        '--nav-sheen-strong': 'rgba(96, 165, 250, 0.18)',
        '--nav-shadow': '0 18px 44px rgba(37, 99, 235, 0.08)',
        '--nav-shadow-strong': '0 26px 64px rgba(37, 99, 235, 0.14)',
        '--nav-title': '#08111f',
        '--nav-link': '#334155',
        '--nav-muted': '#62748a',
        '--nav-accent': '#2563eb',
        '--nav-accent-strong': '#4338ca',
        '--nav-control-bg': 'rgba(255, 255, 255, 0.72)',
        '--nav-control-border': 'rgba(37, 99, 235, 0.12)',
        '--dropdown-bg': 'rgba(248, 251, 255, 0.94)',
        '--nav-divider': 'rgba(37, 99, 235, 0.12)',
      };

  return (
    <nav className={styles.navbar}>
      <div className={styles.wrap}>
        <div
          className={`${styles.shell} ${isScrolled ? styles.shellScrolled : ''}`}
          style={themeVars}
        >
          <Link href="/" className={styles.brand}>
            <div className={styles.logoMark}>
              <ThreeDIcon name="brand" size={28} />
              <span className={styles.logoPulse} />
            </div>
            <div className={styles.brandText}>
              <span className={styles.brandTitle}>
                Fix<span className={styles.brandTitleAccent}>It</span>Finder
              </span>
              <span className={styles.brandSubtitle}>Glass repair cockpit</span>
            </div>
          </Link>

          <div className={styles.desktop}>
            <div className={styles.links}>
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.link} ${isActive(item.href) ? styles.linkActive : ''}`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.themeButton}
              onClick={toggleTheme}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? '☀' : '☾'}
            </button>

            <div className={styles.dropdownWrap} ref={dropdownRef}>
              <button
                type="button"
                className={isAuthenticated ? styles.avatarButton : styles.authButton}
                onClick={toggleAuthDropdown}
                aria-expanded={isAuthDropdownOpen}
                aria-label={isAuthenticated ? 'Account menu' : 'Sign in options'}
                title={isAuthenticated ? 'Account menu' : 'Sign in options'}
              >
                {isAuthenticated ? (
                  user?.image ? (
                    <img
                      src={user.image}
                      alt={user.name || 'User'}
                      className={styles.avatar}
                    />
                  ) : (
                    <span className={styles.avatarFallback}>
                      {user?.name?.[0]?.toUpperCase() || 'U'}
                    </span>
                  )
                ) : (
                  '↗'
                )}
              </button>

              {isAuthDropdownOpen && (
                <div className={styles.dropdown}>
                  {isAuthenticated ? (
                    <>
                      <div className={styles.dropdownHeader}>
                        <span className={styles.dropdownTitle}>
                          {user?.name || 'Signed in'}
                        </span>
                        <span className={styles.dropdownMeta}>
                          {user?.email || 'Your repair workspace is ready.'}
                        </span>
                      </div>
                      <div className={styles.divider} />
                      <Link href="/dashboard" className={styles.dropdownItem}>
                        Dashboard
                        <span>→</span>
                      </Link>
                      <Link href="/dashboard/my-solutions" className={styles.dropdownItem}>
                        My solutions
                        <span>→</span>
                      </Link>
                      <Link href="/diagnose" className={styles.dropdownItem}>
                        Start a diagnosis
                        <span>→</span>
                      </Link>
                      <div className={styles.divider} />
                      <button
                        type="button"
                        className={styles.dropdownLogout}
                        onClick={() => signOut({ callbackUrl: '/' })}
                      >
                        Sign out
                      </button>
                    </>
                  ) : (
                    <>
                      <div className={styles.dropdownHeader}>
                        <span className={styles.dropdownTitle}>Jump into your repair flow</span>
                        <span className={styles.dropdownMeta}>
                          Save diagnostics, track devices, and continue where you left off.
                        </span>
                      </div>
                      <div className={styles.divider} />
                      <Link href="/auth/signup" className={styles.dropdownPrimary}>
                        Create account
                        <span>→</span>
                      </Link>
                      <Link href="/auth/login" className={styles.dropdownSecondary}>
                        Sign in
                        <span>→</span>
                      </Link>
                      <button
                        type="button"
                        className={styles.dropdownGuest}
                        onClick={handleGuestLogin}
                      >
                        Continue as guest
                      </button>
                      <span className={styles.guestHint}>
                        Instant access with limited saved features.
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            <Link href="/diagnose" className={`${styles.ctaButton} ${styles.desktopCTA}`}>
              Start diagnosis
              <span>→</span>
            </Link>

            <button
              type="button"
              className={styles.menuButton}
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {isMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className={styles.mobilePanel} style={themeVars}>
            <div className={styles.mobileInner}>
              <div className={styles.mobileLinks}>
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`${styles.mobileLink} ${
                      isActive(item.href) ? styles.mobileLinkActive : ''
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span>{item.label}</span>
                    <span>→</span>
                  </Link>
                ))}
              </div>

              <div className={styles.mobileCluster}>
                {isAuthenticated ? (
                  <>
                    <div className={styles.mobileUser}>
                      <span className={styles.mobileUserTitle}>
                        {user?.name || 'Signed in'}
                      </span>
                      <span className={styles.mobileUserMeta}>
                        {user?.email || 'Your repair workspace is synced.'}
                      </span>
                    </div>
                    <Link
                      href="/dashboard/my-solutions"
                      className={styles.mobileAction}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span>My solutions</span>
                      <span>→</span>
                    </Link>
                    <button
                      type="button"
                      className={styles.mobileAction}
                      onClick={() => signOut({ callbackUrl: '/' })}
                    >
                      <span>Sign out</span>
                      <span>↗</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/auth/signup"
                      className={styles.mobileAction}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span>Create account</span>
                      <span>→</span>
                    </Link>
                    <Link
                      href="/auth/login"
                      className={styles.mobileAction}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span>Sign in</span>
                      <span>→</span>
                    </Link>
                    <button
                      type="button"
                      className={styles.mobileAction}
                      onClick={handleGuestLogin}
                    >
                      <span>Continue as guest</span>
                      <span>↗</span>
                    </button>
                  </>
                )}

                <Link
                  href="/diagnose"
                  className={styles.mobileAction}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span>Start diagnosis</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
