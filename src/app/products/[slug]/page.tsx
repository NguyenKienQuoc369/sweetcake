import React from 'react';
import { notFound } from 'next/navigation';
import { getRepository } from '@/lib/db/repository';
import { ProductDetailClient } from '@/components/shop/ProductDetailClient';
import { ProductCard } from '@/components/shop/ProductCard';
import { DaisyDivider } from '@/components/brand/BrandMotifs';
import { Reveal } from '@/components/motion/Reveal';

export const dynamic = 'force-dynamic';

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repo = getRepository();
  const product = await repo.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const allProducts = await repo.getProducts();
  const relatedProducts = allProducts.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="sweet-container" style={{ paddingBlock: '36px 80px' }}>
      <ProductDetailClient product={product} />

      <div style={{ marginTop: '72px' }}>
        <Reveal>
          <DaisyDivider />
          <h2
            className="font-display"
            style={{ fontSize: 'var(--text-h2)', marginBlock: '16px 24px', textAlign: 'center' }}
          >
            Các món bánh khác tại tiệm
          </h2>
        </Reveal>
        <div className="product-grid">
          {relatedProducts.map((item, idx) => (
            <Reveal key={item.id} delayMs={idx * 70} yOffset={22}>
              <ProductCard product={item} />
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
