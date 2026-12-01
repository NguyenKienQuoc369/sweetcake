'use client';

import React, { useMemo, useState } from 'react';
import { Product } from '@/types/sweet';
import { formatVND } from '@/lib/format';
import { Reveal } from '@/components/motion/Reveal';
import { DirectContactActionPanel } from '@/components/shop/DirectContactActionPanel';

interface Props {
  product: Product;
}

export function StandardProductOrder({ product }: Props) {
  const [quantity, setQuantity] = useState<number>(4);

  const summaryText = useMemo(
    () => `Chào SWEET, mình muốn hỏi ${product.name} — Số lượng: ${quantity} cái.`,
    [product.name, quantity]
  );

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
          <img src={product.primaryImage} alt={product.name} decoding="async" />
        </div>
      </Reveal>

      <Reveal delayMs={90} yOffset={20} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div>
          <h1 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
            {product.name}
          </h1>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
              {formatVND(product.price)}
            </span>
            <span style={{ color: 'var(--color-ink-muted)', fontSize: '0.92rem', whiteSpace: 'nowrap' }}>
              / {product.unitLabel} (Giá tham khảo)
            </span>
          </div>
          <p style={{ marginTop: '14px', color: 'var(--color-ink-soft)', fontSize: '0.96rem', lineHeight: 1.6 }}>
            {product.editorialDescription}
          </p>
        </div>

        <div>
          <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
            Tính nhanh theo số lượng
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

        <DirectContactActionPanel
          unitPrice={product.price}
          quantity={quantity}
          onChangeQuantity={setQuantity}
          inStock={product.inStock}
          storageGuide={product.storageGuide}
          summaryTextToCopy={summaryText}
        />
      </Reveal>
    </div>
  );
}
