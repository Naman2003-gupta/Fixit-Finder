'use client';

import type { CSSProperties } from 'react';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { resolveThreeDIconName, type ThreeDIconName } from '@/lib/threeDIcons';

const LazyThreeDIconCanvas = dynamic(
  () => import('./ThreeDIconCanvas').then((module) => module.ThreeDIconCanvas),
  { ssr: false }
);

type ThreeDIconProps = {
  name: ThreeDIconName | string;
  size?: number;
  accent?: string;
  secondaryAccent?: string;
  neutral?: string;
  label?: string;
  style?: CSSProperties;
  className?: string;
  float?: boolean;
};

function supportsWebGL() {
  if (typeof window === 'undefined') return false;

  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}

export default function ThreeDIcon({
  name,
  size = 48,
  accent,
  secondaryAccent,
  neutral,
  label,
  style,
  className,
  float = true,
}: ThreeDIconProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState(false);
  const [ready, setReady] = useState(false);
  const [canUseWebGL, setCanUseWebGL] = useState(false);
  const [visible, setVisible] = useState(false);
  const resolvedName = resolveThreeDIconName(name);

  useEffect(() => {
    setReady(true);
    setCanUseWebGL(supportsWebGL());
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof window === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '160px 0px', threshold: 0.1 }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const delay = useMemo(() => {
    const seed = resolvedName
      .split('')
      .reduce((total, character) => total + character.charCodeAt(0), 0);
    return `${(seed % 7) * 0.12}s`;
  }, [resolvedName]);

  const wrapperStyle: CSSProperties = {
    width: size,
    height: size,
    ['--three-d-icon-delay' as string]: delay,
    ...style,
  };

  const iconClasses = [
    'three-d-icon',
    float ? 'three-d-icon--float' : '',
    hovered ? 'three-d-icon--hovered' : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ');

  const fallback = (
    <span className="three-d-icon__fallback">
      <span className="three-d-icon__fallbackCore" />
    </span>
  );

  return (
    <span
      ref={ref}
      className={iconClasses}
      style={wrapperStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-hidden={label ? undefined : 'true'}
      aria-label={label}
      role={label ? 'img' : undefined}
    >
      <span className="three-d-icon__core">
        {ready && canUseWebGL && visible ? (
          <LazyThreeDIconCanvas
            name={resolvedName}
            hovered={hovered}
            accent={accent}
            secondaryAccent={secondaryAccent}
            neutral={neutral}
          />
        ) : (
          fallback
        )}
      </span>
    </span>
  );
}
