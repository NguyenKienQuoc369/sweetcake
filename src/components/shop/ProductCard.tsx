'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Product } from '@/types/sweet';
import { formatVND } from '@/lib/format';
import { BestSellerSeal } from '@/components/brand/BrandMotifs';

export function ProductCard({ product }: { product: Product }) {
  const isCustomizable = product.customizerType !== 'standard';

  const ctaLabel =
    product.customizerType === 'macaron-box' || product.customizerType === 'macaron-mini'
      ? 'Phối thử vị'
      : product.customizerType === 'bento-cake'
      ? 'Xem mẫu bánh'
      : 'Xem chi tiết';

  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} className="product-card-media">
        <img src={product.primaryImage} alt={product.name} loading="lazy" decoding="async" />
        {product.isBestSeller && (
          <span
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              zIndex: 2,
              display: 'inline-flex',
            }}
          >
            <BestSellerSeal size={56} />
          </span>
        )}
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
          ) : (
            <Link
              href={`/products/${product.slug}`}
              className={`btn btn-sm ${isCustomizable ? 'btn-butter' : 'btn-outline'}`}
              style={{ padding: '7px 14px', fontSize: '0.8rem' }}
            >
              {ctaLabel} <ArrowUpRight size={14} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
