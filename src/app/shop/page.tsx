import React from 'react';
import { getRepository } from '@/lib/db/repository';
import { ShopCatalogClient } from '@/components/shop/ShopCatalogClient';
import { getGoogleMapsUrl } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function ShopPage() {
  const repo = getRepository();
  const products = await repo.getProducts();

  return (
    <div className="sweet-container" style={{ paddingBlock: '44px 88px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
          Menu bánh&nbsp;SWEET
        </h1>
        <p style={{ color: 'var(--color-ink-soft)', marginTop: '6px', maxWidth: '640px' }}>
          Bánh ngọt làm mới mỗi ngày tại{' '}
          <a
            href={getGoogleMapsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-map-link"
          >
            58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng, TP.HCM
          </a>
          .
        </p>
      </div>

      <ShopCatalogClient products={products} />
    </div>
  );
}
