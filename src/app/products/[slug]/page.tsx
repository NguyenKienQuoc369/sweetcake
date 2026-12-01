import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getRepository } from '@/lib/db/repository';
import { ProductDetailClient } from '@/components/shop/ProductDetailClient';
import { ProductCard } from '@/components/shop/ProductCard';
import { DaisyDivider } from '@/components/brand/BrandMotifs';
import { Reveal } from '@/components/motion/Reveal';
import { formatVND } from '@/lib/format';
import { getProductJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const repo = getRepository();
  const product = await repo.getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Không tìm thấy bánh',
    };
  }

  const cleanName = product.name.replace(/\u00A0/g, ' ').replace(/\s*—\s*/g, ' ');
  const cleanDesc = `${product.editorialDescription.replace(/\u00A0/g, ' ')} Giá tham khảo tại tiệm SWEET CAKE Hòa Hưng, TP.HCM: ${formatVND(product.price)} / ${product.unitLabel.replace(/\u00A0/g, ' ')}.`;

  return {
    title: cleanName,
    description: cleanDesc,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: `SWEET CAKE — ${cleanName} (${formatVND(product.price)})`,
      description: cleanDesc,
      url: `/products/${product.slug}`,
      images: [
        {
          url: product.primaryImage,
          alt: `${cleanName} — SWEET CAKE TP.HCM`,
        },
      ],
    },
  };
}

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
  const productJsonLd = getProductJsonLd(product);

  return (
    <div className="sweet-container" style={{ paddingBlock: '36px 80px' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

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
