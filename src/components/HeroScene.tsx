'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type HeroSceneProps = {
  className?: string;
  isDark: boolean;
};

type DisposableObject3D = THREE.Object3D & {
  geometry?: THREE.BufferGeometry;
  material?: THREE.Material | THREE.Material[];
};

export default function HeroScene({ className, isDark }: HeroSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || typeof window === 'undefined') {
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.5, 8);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, prefersReducedMotion ? 1 : 1.35));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const root = new THREE.Group();
    scene.add(root);

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.18, 1),
      new THREE.MeshPhysicalMaterial({
        color: isDark ? 0x8b5cf6 : 0x7c3aed,
        emissive: isDark ? 0x312e81 : 0x4f46e5,
        emissiveIntensity: isDark ? 0.75 : 0.5,
        roughness: 0.22,
        metalness: 0.58,
        transmission: 0.35,
        thickness: 0.9,
        transparent: true,
        opacity: isDark ? 0.78 : 0.6,
      })
    );

    const shell = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.85, 0.18, 220, 32),
      new THREE.MeshStandardMaterial({
        color: isDark ? 0x67e8f9 : 0x2563eb,
        wireframe: true,
        transparent: true,
        opacity: isDark ? 0.4 : 0.28,
      })
    );

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.05, 96),
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xa5b4fc : 0x4338ca,
        transparent: true,
        opacity: isDark ? 0.18 : 0.12,
        side: THREE.DoubleSide,
      })
    );
    halo.rotation.x = Math.PI / 2.6;
    halo.position.y = -0.85;

    root.add(core);
    root.add(shell);
    root.add(halo);

    const ringOrbit = new THREE.Group();
    ringOrbit.rotation.set(1.1, 0.4, 0.3);
    root.add(ringOrbit);

    const ringGeometry = new THREE.TorusGeometry(2.55, 0.04, 14, 120);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: isDark ? 0xffffff : 0x1d4ed8,
      transparent: true,
      opacity: isDark ? 0.22 : 0.16,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ringOrbit.add(ring);

    const particlesCount = prefersReducedMotion ? 420 : 900;
    const positions = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i += 1) {
      const i3 = i * 3;
      const radius = 2.4 + Math.random() * 3.8;
      const angle = Math.random() * Math.PI * 2;
      const spread = (Math.random() - 0.5) * 3.5;

      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = spread;
      positions[i3 + 2] = Math.sin(angle) * radius;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: isDark ? 0.048 : 0.04,
      color: isDark ? 0xe0f2fe : 0x3b82f6,
      transparent: true,
      opacity: isDark ? 0.78 : 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    const ambient = new THREE.AmbientLight(isDark ? 0xb3c7ff : 0xc4b5fd, isDark ? 1.45 : 1.2);
    const keyLight = new THREE.PointLight(isDark ? 0x60a5fa : 0x3b82f6, 18, 24);
    keyLight.position.set(5.5, 4.2, 5.2);

    const fillLight = new THREE.PointLight(isDark ? 0x8b5cf6 : 0x6366f1, 14, 26);
    fillLight.position.set(-6, -2.5, 3);

    const rimLight = new THREE.PointLight(isDark ? 0x67e8f9 : 0x06b6d4, 12, 22);
    rimLight.position.set(0, 6, -3.5);

    scene.add(ambient, keyLight, fillLight, rimLight);

    const resize = () => {
      const width = Math.max(mount.clientWidth, 1);
      const height = Math.max(mount.clientHeight, 1);

      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    const timer = new THREE.Timer();
    timer.connect(document);
    let frameId = 0;
    let intersectionObserver: IntersectionObserver | null = null;

    const renderFrame = (elapsed: number) => {
      const drift = prefersReducedMotion ? 0.35 : 1;

      root.rotation.y = elapsed * 0.24 * drift;
      root.rotation.x = Math.sin(elapsed * 0.45) * 0.18;
      shell.rotation.x = elapsed * 0.12 * drift;
      shell.rotation.z = elapsed * 0.1 * drift;
      core.position.y = Math.sin(elapsed * 0.9) * 0.24;
      ringOrbit.rotation.z = elapsed * 0.15 * drift;
      particles.rotation.y = -elapsed * 0.04 * drift;
      particles.rotation.x = Math.sin(elapsed * 0.18) * 0.08;
      camera.position.x = Math.sin(elapsed * 0.22) * 0.45;
      camera.position.y = 0.4 + Math.cos(elapsed * 0.18) * 0.18;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    const animate = (timestamp: number) => {
      timer.update(timestamp);
      renderFrame(timer.getElapsed());
      frameId = window.requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      if (frameId !== 0) {
        return;
      }

      timer.reset();
      frameId = window.requestAnimationFrame(animate);
    };

    const stopAnimation = () => {
      if (frameId === 0) {
        return;
      }

      window.cancelAnimationFrame(frameId);
      frameId = 0;
    };

    renderFrame(0);

    if ('IntersectionObserver' in window) {
      intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            startAnimation();
            return;
          }

          stopAnimation();
          renderFrame(timer.getElapsed());
        },
        {
          threshold: 0.12,
          rootMargin: '120px 0px',
        }
      );

      intersectionObserver.observe(mount);
    } else {
      startAnimation();
    }

    startAnimation();

    return () => {
      stopAnimation();
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      timer.dispose();

      scene.traverse((object) => {
        const disposable = object as DisposableObject3D;

        disposable.geometry?.dispose();

        if (Array.isArray(disposable.material)) {
          disposable.material.forEach((material) => material.dispose());
        } else {
          disposable.material?.dispose();
        }
      });

      renderer.dispose();

      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [isDark]);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
}
