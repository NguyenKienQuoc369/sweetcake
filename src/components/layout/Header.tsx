'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Menu, X, MapPin } from 'lucide-react';
import { SweetLogo, DaisyIcon } from '@/components/brand/BrandMotifs';
import { useCart } from '@/context/CartContext';
import { getGoogleMapsUrl } from '@/lib/format';

const NAV_LINKS = [
  { href: '/', label: 'Trang chủ' },
  { href: '/shop', label: 'Menu bánh' },
  { href: '/products/macaron-box-6', label: 'Macaron hộp 6' },
  { href: '/products/macaron-mini-150g', label: 'Macaron Mini' },
  { href: '/products/bento-cake', label: 'Bento Cake' },
  { href: '/orders', label: 'Tra cứu đơn' },
];

export function Header() {
  const pathname = usePathname();
  const { totalItems, openDrawer, badgePulseKey } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backgroundColor: scrolled
          ? 'rgba(248, 245, 239, 0.96)'
          : 'rgba(248, 245, 239, 0.9)',
        backdropFilter: 'blur(12px)',
        borderBottom: scrolled
          ? '1px solid var(--color-border-strong)'
          : '1px solid var(--color-border)',
        boxShadow: scrolled ? '0 8px 24px rgba(23, 23, 23, 0.05)' : 'none',
        transition:
          'background-color var(--motion-normal) var(--ease-out), box-shadow var(--motion-normal) var(--ease-out)',
      }}
    >
      {/* Restored Cute Top Blush-Pink Daisy Strip! */}
      <div
        style={{
          backgroundColor: 'var(--color-pink-soft)',
          borderBottom: '1px solid var(--color-border)',
          padding: '6px 14px',
          textAlign: 'center',
          fontSize: '0.76rem',
          fontWeight: 600,
          color: 'var(--color-ink)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '7px',
        }}
      >
        <span className="animate-daisy-rock" style={{ display: 'inline-flex', flexShrink: 0 }}>
          <DaisyIcon size={14} />
        </span>
        <span className="top-bar-text">
          A little sweetness, a little happiness
          <span className="hide-mobile-topbar">
            {' '}
            · Bánh tươi mỗi ngày tại{' '}
            <a
              href={getGoogleMapsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline', textUnderlineOffset: '2px' }}
            >
              58 Đ. Đồng Nai, Hòa Hưng
            </a>
          </span>
        </span>
        <span className="animate-daisy-rock" style={{ display: 'inline-flex', flexShrink: 0 }}>
          <DaisyIcon size={14} />
        </span>
      </div>

      {/* Main Header Bar */}
      <div
        className="sweet-container"
        style={{
          height: scrolled ? 'calc(var(--header-height) - 6px)' : 'var(--header-height)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          transition: 'height var(--motion-normal) var(--ease-out)',
        }}
      >
        <Link href="/" aria-label="SWEET Trang chủ" className="sweet-logo-link">
          <SweetLogo variant="horizontal" />
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="desktop-nav"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'clamp(14px, 2vw, 28px)',
          }}
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname === link.href || pathname.startsWith(link.href + '/');
            return (
              <Link
                key={link.href}
                href={link.href}
                data-active={active ? 'true' : 'false'}
                className="nav-link-animated"
                style={{
                  fontSize: '0.92rem',
                  fontWeight: active ? 700 : 500,
                  color: active ? 'var(--color-ink)' : 'var(--color-ink-soft)',
                  whiteSpace: 'nowrap',
                }}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Restored Playful Tactile Butter Cart Button + Animated Pulse Badge! */}
          <button
            key={badgePulseKey > 0 ? `cart-btn-${badgePulseKey}` : 'cart-btn-0'}
            type="button"
            onClick={openDrawer}
            className={`btn btn-butter btn-sm ${badgePulseKey > 0 ? 'animate-cart-pulse' : ''}`}
            style={{
              padding: '8px 14px',
              gap: '8px',
            }}
            aria-label={`Mở giỏ hàng (${totalItems} sản phẩm)`}
          >
            <ShoppingBag size={16} />
            <span className="hide-xs">Giỏ bánh</span>
            <span
              key={badgePulseKey}
              className="animate-pop"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '22px',
                height: '22px',
                paddingInline: '6px',
                borderRadius: '999px',
                backgroundColor: 'var(--color-ink)',
                color: 'var(--color-cream)',
                fontSize: '0.75rem',
                fontWeight: 700,
              }}
            >
              {totalItems}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="mobile-nav-btn"
            aria-label="Mở menu điều hướng"
            aria-expanded={mobileMenuOpen}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: '1.5px solid var(--color-ink)',
              backgroundColor: mobileMenuOpen
                ? 'var(--color-pink-soft)'
                : 'var(--color-cream-elevated)',
              alignItems: 'center',
              justifyContent: 'center',
              transition:
                'transform var(--motion-fast) var(--ease-spring), background-color var(--motion-fast) ease',
            }}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Smooth Mobile Navigation Drawer */}
      <div
        style={{
          maxHeight: mobileMenuOpen ? '440px' : '0px',
          opacity: mobileMenuOpen ? 1 : 0,
          overflow: 'hidden',
          borderTop: mobileMenuOpen ? '1px solid var(--color-border-strong)' : '0px solid transparent',
          backgroundColor: 'var(--color-cream-elevated)',
          transition:
            'max-height 340ms var(--ease-out), opacity 240ms var(--ease-out)',
        }}
      >
        <div
          style={{
            padding: '14px 20px 22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname === link.href || pathname.startsWith(link.href + '/');
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  fontSize: '1.02rem',
                  fontWeight: active ? 700 : 500,
                  color: active ? 'var(--color-chocolate)' : 'var(--color-ink)',
                  paddingBlock: '10px',
                  borderBottom: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span>{link.label}</span>
                {active && <DaisyIcon size={15} />}
              </Link>
            );
          })}

          <div
            style={{
              marginTop: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              fontSize: '0.82rem',
              color: 'var(--color-ink-soft)',
            }}
          >
            <a
              href={getGoogleMapsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
              }}
            >
              <MapPin size={14} /> 58 Đ. Đồng Nai, Hòa Hưng (Google Maps)
            </a>

            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              style={{ color: 'var(--color-ink-muted)' }}
            >
              Admin
            </Link>
          </div>
        </div>
      </div>

      <style jsx>{`
        .mobile-nav-btn {
          display: none;
        }
        @media (max-width: 1023px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-nav-btn {
            display: inline-flex !important;
          }
        }
        @media (max-width: 639px) {
          .hide-mobile-topbar {
            display: none;
          }
        }
        @media (max-width: 480px) {
          .hide-xs {
            display: none;
          }
        }
      `}</style>
    </header>
  );
}
