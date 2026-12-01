'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CartItem, Product } from '@/types/sweet';
import { formatVND } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { AnimatedCurrency, Reveal } from '@/components/motion/Reveal';

interface Props {
  product: Product;
  editingItem?: CartItem;
}

export function StandardProductOrder({ product, editingItem }: Props) {
  const router = useRouter();
  const { addItem, replaceItem } = useCart();
  const [quantity, setQuantity] = useState<number>(4);
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (editingItem && editingItem.customization.type === 'standard') {
      setQuantity(editingItem.quantity);
    }
  }, [editingItem]);

  const handleAddToCart = () => {
    const payload = {
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      unitLabel: product.unitLabel,
      unitPrice: product.price,
      quantity,
      thumbnail: product.primaryImage,
      customization: {
        type: 'standard' as const,
      },
    };

    if (editingItem) {
      replaceItem(editingItem.cartItemId, payload);
      router.push('/cart');
      return;
    }

    addItem(payload, true);
    setAddedSuccess(true);
    window.setTimeout(() => setAddedSuccess(false), 1800);
  };

  return (
    <div className="customizer-layout">
      <Reveal yOffset={20} className="customizer-sticky-col">
        <div
          className="editorial-frame"
          style={{
            borderRadius: '18px',
            border: '1px solid var(--color-border)',
            aspectRatio: '4 / 5',
          }}
        >
          <img src={product.primaryImage} alt={product.name} />
        </div>
      </Reveal>

      <Reveal delayMs={90} yOffset={20} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div>
          <h1 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
            {product.name}
          </h1>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '8px' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>
              {formatVND(product.price)}
            </span>
            <span style={{ color: 'var(--color-ink-muted)', fontSize: '0.92rem' }}>
              / {product.unitLabel}
            </span>
          </div>
          <p style={{ marginTop: '14px', color: 'var(--color-ink-soft)', fontSize: '0.96rem', lineHeight: 1.6 }}>
            {product.editorialDescription}
          </p>
        </div>

        <div>
          <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
            Chọn nhanh số lượng
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
            {[1, 4, 6, 10].map((presetQty) => (
              <button
                key={presetQty}
                type="button"
                onClick={() => setQuantity(presetQty)}
                className={`chip ${quantity === presetQty ? 'chip-active' : ''}`}
              >
                {presetQty} cái
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            paddingTop: '18px',
            borderTop: '1px solid var(--color-border-strong)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                border: '1px solid var(--color-border-strong)',
                borderRadius: '8px',
                backgroundColor: 'var(--color-cream-elevated)',
              }}
            >
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                style={{ width: '40px', height: '40px', border: 'none', background: 'none', fontSize: '1.1rem' }}
              >
                −
              </button>
              <span key={quantity} className="animate-pop" style={{ minWidth: '36px', textAlign: 'center', fontWeight: 600 }}>
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                style={{ width: '40px', height: '40px', border: 'none', background: 'none', fontSize: '1.1rem' }}
              >
                +
              </button>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)', marginRight: '8px' }}>
                Tạm tính
              </span>
              <AnimatedCurrency
                value={product.price * quantity}
                formatter={formatVND}
                style={{ fontSize: '1.45rem', fontWeight: 700 }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className="btn btn-primary"
            style={{ width: '100%', paddingBlock: '14px', fontSize: '0.96rem' }}
          >
            {!product.inStock
              ? 'Tạm hết bánh'
              : editingItem
              ? 'Cập nhật số lượng'
              : addedSuccess
              ? 'Đã thêm vào giỏ hàng ✓'
              : 'Thêm vào giỏ hàng'}
          </button>

          <p style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
            {product.storageGuide}
          </p>
        </div>
      </Reveal>
    </div>
  );
}
