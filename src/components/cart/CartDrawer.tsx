'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { X, Trash2, Edit3, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatVND } from '@/lib/format';
import { CustomizationSummary } from '@/components/cart/CustomizationSummary';
import { AnimatedCurrency } from '@/components/motion/Reveal';

export function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer, subtotal, updateQuantity, removeItem } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        justifyContent: 'flex-end',
        pointerEvents: isDrawerOpen ? 'auto' : 'none',
        visibility: isDrawerOpen ? 'visible' : 'hidden',
        transition: isDrawerOpen ? 'visibility 0ms' : 'visibility 0ms 340ms',
      }}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isDrawerOpen}
      aria-label="Giỏ hàng SWEET"
    >
      {/* Animated Blur Backdrop */}
      <div
        onClick={closeDrawer}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(23, 23, 23, 0.36)',
          backdropFilter: 'blur(3px)',
          opacity: isDrawerOpen ? 1 : 0,
          transition: 'opacity 320ms var(--ease-out)',
        }}
      />

      {/* Sliding Drawer Panel */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: '450px',
          height: '100%',
          backgroundColor: 'var(--color-cream)',
          borderLeft: '1px solid var(--color-border-strong)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-md)',
          transform: isDrawerOpen ? 'translate3d(0, 0, 0)' : 'translate3d(100%, 0, 0)',
          transition: 'transform 360ms var(--ease-out)',
        }}
      >
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingBag size={19} />
            <h2 className="font-display" style={{ fontSize: '1.35rem' }}>
              Giỏ hàng
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Đóng giỏ hàng"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: '1px solid var(--color-border-strong)',
              backgroundColor: 'var(--color-cream-elevated)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'transform var(--motion-fast) var(--ease-spring)',
            }}
          >
            <X size={17} />
          </button>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {items.length === 0 ? (
            <div
              style={{
                margin: 'auto 0',
                textAlign: 'center',
                padding: '32px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <p className="font-display" style={{ fontSize: '1.3rem' }}>
                Giỏ hàng đang trống
              </p>
              <p style={{ color: 'var(--color-ink-muted)', fontSize: '0.9rem' }}>
                Chọn các món bánh yêu thích để bắt đầu đặt đơn nhé.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="btn btn-primary"
                style={{ marginTop: '8px' }}
              >
                Xem menu bánh
              </Link>
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={item.cartItemId}
                style={{
                  backgroundColor: 'var(--color-cream-elevated)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '14px',
                  padding: '14px',
                  display: 'flex',
                  gap: '12px',
                  animation: isDrawerOpen
                    ? `sweetFadeUp 360ms var(--ease-out) ${Math.min(idx * 55, 240)}ms both`
                    : 'none',
                  transition: 'border-color var(--motion-fast) ease, box-shadow var(--motion-fast) ease',
                }}
              >
                <img
                  src={item.thumbnail}
                  alt={item.productName}
                  style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '10px',
                    objectFit: 'cover',
                    border: '1px solid var(--color-border)',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <Link
                      href={`/products/${item.productSlug}?edit=${item.cartItemId}`}
                      onClick={closeDrawer}
                      style={{ fontWeight: 700, fontSize: '0.94rem', lineHeight: 1.3 }}
                    >
                      {item.productName}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.cartItemId)}
                      aria-label="Xóa sản phẩm"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-ink-muted)',
                        padding: '2px',
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
                    {formatVND(item.unitPrice)} / {item.unitLabel}
                  </div>

                  <CustomizationSummary customization={item.customization} compact />

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: '10px',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          border: '1px solid var(--color-border-strong)',
                          borderRadius: '999px',
                          backgroundColor: 'var(--color-cream)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                          style={{
                            width: '28px',
                            height: '28px',
                            border: 'none',
                            background: 'none',
                            fontWeight: 700,
                          }}
                        >
                          −
                        </button>
                        <span
                          key={item.quantity}
                          className="animate-pop"
                          style={{
                            minWidth: '24px',
                            textAlign: 'center',
                            fontSize: '0.85rem',
                            fontWeight: 700,
                          }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                          style={{
                            width: '28px',
                            height: '28px',
                            border: 'none',
                            background: 'none',
                            fontWeight: 700,
                          }}
                        >
                          +
                        </button>
                      </div>

                      {item.customization.type !== 'standard' && (
                        <Link
                          href={`/products/${item.productSlug}?edit=${item.cartItemId}`}
                          onClick={closeDrawer}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.76rem',
                            fontWeight: 600,
                            color: 'var(--color-chocolate)',
                            textDecoration: 'underline',
                          }}
                        >
                          <Edit3 size={12} />
                          Sửa
                        </Link>
                      )}
                    </div>

                    <AnimatedCurrency
                      value={item.subtotal}
                      formatter={formatVND}
                      style={{ fontWeight: 700, fontSize: '0.94rem' }}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div
            style={{
              padding: '18px 24px calc(22px + env(safe-area-inset-bottom, 0px))',
              borderTop: '1px solid var(--color-border-strong)',
              backgroundColor: 'var(--color-cream-elevated)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--color-ink-soft)' }}>Tạm tính</span>
              <AnimatedCurrency
                value={subtotal}
                formatter={formatVND}
                className="font-display"
                style={{ fontSize: '1.45rem', fontWeight: 700 }}
              />
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
              Thanh toán trực tiếp khi nhận bánh.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.35fr', gap: '10px' }}>
              <Link href="/cart" onClick={closeDrawer} className="btn btn-outline">
                Giỏ hàng
              </Link>
              <Link href="/checkout" onClick={closeDrawer} className="btn btn-primary">
                Đặt bánh <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
