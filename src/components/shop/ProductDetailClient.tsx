'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Product } from '@/types/sweet';
import { MacaronBoxCustomizer } from '@/components/customizers/MacaronBoxCustomizer';
import { MacaronMiniScaleCustomizer } from '@/components/customizers/MacaronMiniScaleCustomizer';
import { BentoCakeCustomizer } from '@/components/customizers/BentoCakeCustomizer';
import { CanneleCustomizer } from '@/components/customizers/CanneleCustomizer';
import { StandardProductOrder } from '@/components/customizers/StandardProductOrder';

export function ProductDetailClient({ product }: { product: Product }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <Link
          href="/shop"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: 'var(--color-ink-soft)',
          }}
        >
          <ArrowLeft size={16} /> Quay lại Menu bánh
        </Link>
      </div>

      {product.customizerType === 'macaron-box' && (
        <MacaronBoxCustomizer product={product} />
      )}
      {product.customizerType === 'macaron-mini' && (
        <MacaronMiniScaleCustomizer product={product} />
      )}
      {product.customizerType === 'bento-cake' && (
        <BentoCakeCustomizer product={product} />
      )}
      {product.customizerType === 'cannele' && (
        <CanneleCustomizer product={product} />
      )}
      {product.customizerType === 'standard' && (
        <StandardProductOrder product={product} />
      )}
    </div>
  );
}
