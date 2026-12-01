'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { Product } from '@/types/sweet';
import { formatVND } from '@/lib/format';
import { useCart } from '@/context/CartContext';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [quickAdded, setQuickAdded] = useState(false);

  const isCustomizable = product.customizerType !== 'standard';

  const handleQuickAddStandard = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!product.inStock) return;
    addItem(
      {
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        unitLabel: product.unitLabel,
        unitPrice: product.price,
        quantity: 1,
        thumbnail: product.primaryImage,
        customization: { type: 'standard' },
      },
      true
    );
    setQuickAdded(true);
    window.setTimeout(() => setQuickAdded(false), 1400);
  };

  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} className="product-card-media">
        <img src={product.primaryImage} alt={product.name} loading="lazy" />
      </Link>

      <div className="product-card-body">
        <Link href={`/products/${product.slug}`}>
          <h3
            className="product-card-title"
            style={{
              fontSize: '1.04rem',
              fontWeight: 700,
              lineHeight: 1.32,
              color: 'var(--color-ink)',
            }}
          >
            {product.name}
          </h3>
        </Link>

        <p
          className="product-card-desc"
          style={{
            fontSize: '0.85rem',
            color: 'var(--color-ink-soft)',
            lineHeight: 1.45,
          }}
        >
          {product.shortDescription}
        </p>

        <div className="product-card-footer">
          <span style={{ fontWeight: 700, fontSize: '1.02rem', whiteSpace: 'nowrap' }}>
            {formatVND(product.price)}
          </span>

          {!product.inStock ? (
            <span
              style={{
                fontSize: '0.82rem',
                color: 'var(--color-ink-muted)',
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              Tạm hết
            </span>
          ) : isCustomizable ? (
            <Link
              href={`/products/${product.slug}`}
              className="btn btn-butter btn-sm"
              style={{ padding: '7px 14px', fontSize: '0.8rem' }}
            >
              Chọn bánh <ArrowUpRight size={14} />
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleQuickAddStandard}
              className="btn btn-primary btn-sm"
              style={{ padding: '7px 14px', fontSize: '0.8rem' }}
            >
              {quickAdded ? (
                <>
                  <Check size={14} /> Đã thêm
                </>
              ) : (
                <>
                  <Plus size={14} /> Thêm giỏ
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
