'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Product } from '@/types/sweet';
import { useCart } from '@/context/CartContext';
import { MacaronBoxCustomizer } from '@/components/customizers/MacaronBoxCustomizer';
import { MacaronMiniScaleCustomizer } from '@/components/customizers/MacaronMiniScaleCustomizer';
import { BentoCakeCustomizer } from '@/components/customizers/BentoCakeCustomizer';
import { CanneleCustomizer } from '@/components/customizers/CanneleCustomizer';
import { StandardProductOrder } from '@/components/customizers/StandardProductOrder';

function ProductDetailInner({ product }: { product: Product }) {
  const searchParams = useSearchParams();
  const editCartItemId = searchParams.get('edit');
  const { getItemById } = useCart();

  const editingItem = editCartItemId ? getItemById(editCartItemId) : undefined;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Top Breadcrumb + Edit Mode Notice */}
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
          <ArrowLeft size={16} /> Quay lại Tiệm bánh SWEET
        </Link>

        {editingItem && (
          <span
            style={{
              fontSize: '0.84rem',
              color: 'var(--color-chocolate)',
              fontWeight: 600,
            }}
          >
            Đang chỉnh sửa món bánh trong giỏ hàng
          </span>
        )}
      </div>

      {/* Render the exact interactive experience for this product */}
      {product.customizerType === 'macaron-box' && (
        <MacaronBoxCustomizer product={product} editingItem={editingItem} />
      )}
      {product.customizerType === 'macaron-mini' && (
        <MacaronMiniScaleCustomizer product={product} editingItem={editingItem} />
      )}
      {product.customizerType === 'bento-cake' && (
        <BentoCakeCustomizer product={product} editingItem={editingItem} />
      )}
      {product.customizerType === 'cannele' && (
        <CanneleCustomizer product={product} editingItem={editingItem} />
      )}
      {product.customizerType === 'standard' && (
        <StandardProductOrder product={product} editingItem={editingItem} />
      )}
    </div>
  );
}

export function ProductDetailClient({ product }: { product: Product }) {
  return (
    <Suspense fallback={<div style={{ paddingBlock: '48px' }}>Đang tải quầy bánh SWEET...</div>}>
      <ProductDetailInner product={product} />
    </Suspense>
  );
}
