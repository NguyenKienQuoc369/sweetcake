'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * Scroll-triggered editorial reveal using IntersectionObserver.
 * Animates once cleanly when entering the viewport, respecting prefers-reduced-motion via CSS.
 */
export function Reveal({
  children,
  delayMs = 0,
  yOffset = 22,
  scale = 1,
  className = '',
  style,
}: {
  children: React.ReactNode;
  delayMs?: number;
  yOffset?: number;
  scale?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Immediately show if reduced motion is preferred
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`sweet-reveal ${visible ? 'sweet-reveal-visible' : ''} ${className}`}
      style={{
        ...style,
        ['--reveal-delay' as string]: `${delayMs}ms`,
        ['--reveal-y' as string]: `${yOffset}px`,
        ['--reveal-scale' as string]: scale,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Animated number formatter for smooth price / subtotal updates.
 */
export function AnimatedCurrency({
  value,
  formatter,
  className = '',
  style,
}: {
  value: number;
  formatter: (n: number) => string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [displayed, setDisplayed] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    prevRef.current = value;
    if (start === end) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayed(end);
      return;
    }

    let rafId = 0;
    const duration = 300;
    const t0 = performance.now();

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayed(Math.round(start + (end - start) * eased));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span className={className} style={style}>
      {formatter(displayed)}
    </span>
  );
}
