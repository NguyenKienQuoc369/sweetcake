'use client';

import React from 'react';
import Link from 'next/link';
import { Trash2, Edit3, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatVND } from '@/lib/format';
import { CustomizationSummary } from '@/components/cart/CustomizationSummary';
import { PAYMENT_POLICY_MESSAGE } from '@/data/catalog';

export default function CartPage() {
  const { items, hydrated, subtotal, updateQuantity, removeItem } = useCart();

  if (!hydrated) {
    return (
      <div className="sweet-container" style={{ paddingBlock: '64px' }}>
        Đang mở giỏ bánh của bạn...
      </div>
    );
  }

  return (
    <div className="sweet-container" style={{ paddingBlock: '44px 88px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
          Giỏ hàng
        </h1>
      </div>

      {items.length === 0 ? (
        <div
          style={{
            padding: '56px 24px',
            borderRadius: '24px',
            backgroundColor: 'var(--color-cream-elevated)',
            border: '1px solid var(--color-border-strong)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '14px',
          }}
        >
          <ShoppingBag size={36} strokeWidth={1.5} />
          <h2 className="font-display" style={{ fontSize: '1.6rem' }}>
            Chưa có chiếc bánh nào trong giỏ
          </h2>
          <p style={{ color: 'var(--color-ink-soft)', maxWidth: '460px' }}>
            Hãy ghé quầy bánh để tự tay xếp hộp Macaron 6 chiếc, cân 150g Macaron Mini hoặc chọn mẫu
            Bento Cake cho dịp đặc biệt nhé!
          </p>
          <Link href="/shop" className="btn btn-primary" style={{ marginTop: '8px' }}>
            Ghé Tiệm bánh SWEET
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
            gap: '32px',
            alignItems: 'start',
          }}
        >
          {/* Left: Cart Items List */}
          <div style={{ gridColumn: 'span 1', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {items.map((item) => (
              <div
                key={item.cartItemId}
                style={{
                  backgroundColor: 'var(--color-cream-elevated)',
                  borderRadius: '18px',
                  border: '1px solid var(--color-border-strong)',
                  padding: '18px',
                  display: 'flex',
                  gap: '16px',
                  flexWrap: 'wrap',
                }}
              >
                <img
                  src={item.thumbnail}
                  alt={item.productName}
                  style={{
                    width: '96px',
                    height: '96px',
                    borderRadius: '12px',
                    objectFit: 'cover',
                    border: '1px solid var(--color-border)',
                    flexShrink: 0,
                  }}
                />

                <div style={{ flex: 1, minWidth: '210px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                    <Link
                      href={`/products/${item.productSlug}?edit=${item.cartItemId}`}
                      style={{ fontSize: '1.08rem', fontWeight: 700 }}
                    >
                      {item.productName}
                    </Link>
                    <span style={{ fontWeight: 800, fontSize: '1.08rem' }}>
                      {formatVND(item.subtotal)}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.84rem', color: 'var(--color-ink-muted)', marginTop: '2px' }}>
                    Đơn giá: {formatVND(item.unitPrice)} / {item.unitLabel}
                  </div>

                  <div style={{ marginTop: '6px' }}>
                    <CustomizationSummary customization={item.customization} />
                  </div>

                  <div
                    style={{
                      marginTop: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          border: '1.5px solid var(--color-ink)',
                          borderRadius: '999px',
                          backgroundColor: 'var(--color-cream)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                          style={{ width: '32px', height: '32px', border: 'none', background: 'none', fontWeight: 700 }}
                        >
                          −
                        </button>
                        <span style={{ minWidth: '28px', textAlign: 'center', fontWeight: 700 }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                          style={{ width: '32px', height: '32px', border: 'none', background: 'none', fontWeight: 700 }}
                        >
                          +
                        </button>
                      </div>

                      <Link
                        href={`/products/${item.productSlug}?edit=${item.cartItemId}`}
                        className="btn btn-outline btn-sm"
                        style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                      >
                        <Edit3 size={13} /> Chỉnh sửa lựa chọn
                      </Link>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.cartItemId)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-error)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Trash2 size={14} /> Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Summary Box */}
          <div
            style={{
              backgroundColor: 'var(--color-cream-elevated)',
              borderRadius: '20px',
              border: '1.5px solid var(--color-ink)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              position: 'sticky',
              top: '104px',
            }}
          >
            <h2 className="font-display" style={{ fontSize: '1.45rem' }}>
              Tóm tắt đơn bánh
            </h2>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
              <span style={{ color: 'var(--color-ink-soft)' }}>Số dòng sản phẩm</span>
              <strong>{items.length} món</strong>
            </div>

            <div
              style={{
                paddingTop: '14px',
                borderTop: '1px solid var(--color-border-strong)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}
            >
              <span style={{ fontWeight: 700 }}>Tạm tính</span>
              <span className="font-display" style={{ fontSize: '1.75rem', fontWeight: 700 }}>
                {formatVND(subtotal)}
              </span>
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: '12px',
                backgroundColor: 'var(--color-pink-soft)',
                fontSize: '0.82rem',
                lineHeight: 1.5,
                color: 'var(--color-ink)',
              }}
            >
              {PAYMENT_POLICY_MESSAGE}
            </div>

            <Link href="/checkout" className="btn btn-primary" style={{ width: '100%', paddingBlock: '15px' }}>
              Tiến hành đặt bánh <ArrowRight size={17} />
            </Link>

            <Link href="/shop" className="btn btn-outline" style={{ width: '100%' }}>
              Chọn thêm bánh khác
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
