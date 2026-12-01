'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Product, ProductCategory } from '@/types/sweet';
import { ProductCard } from '@/components/shop/ProductCard';
import { Reveal } from '@/components/motion/Reveal';

const CATEGORY_TABS: { id: 'all' | ProductCategory; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'macaron', label: 'Macaron' },
  { id: 'bento', label: 'Bento' },
  { id: 'cannele', label: 'Cannelé' },
  { id: 'pastry', label: 'Bánh dứa' },
];

export function ShopCatalogClient({ products }: { products: Product[] }) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      const inFlavors = (p.flavors || []).some((f) => f.name.toLowerCase().includes(q));
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        inFlavors
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <Reveal yOffset={14}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            padding: '18px 20px',
            borderRadius: '18px',
            backgroundColor: 'var(--color-cream-elevated)',
            border: '1px solid var(--color-border-strong)',
          }}
        >
          <div className="chip-scroll-row" style={{ maxWidth: '100%' }}>
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`chip ${selectedCategory === tab.id ? 'chip-active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', flex: '1 1 280px', justifyContent: 'flex-end' }}>
            <div style={{ position: 'relative', flex: '1 1 210px', maxWidth: '300px' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-ink-muted)',
                }}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm bánh, vị matcha, phô mai..."
                className="field-input"
                style={{ paddingLeft: '36px', paddingBlock: '9px' }}
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sắp xếp sản phẩm"
              className="field-select"
              style={{ width: 'auto', paddingBlock: '9px' }}
            >
              <option value="featured">Mặc định</option>
              <option value="price-asc">Giá thấp đến cao</option>
              <option value="price-desc">Giá cao đến thấp</option>
            </select>
          </div>
        </div>
      </Reveal>

      {filteredProducts.length === 0 ? (
        <div
          className="animate-fade-up"
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            borderRadius: '18px',
            backgroundColor: 'var(--color-cream-elevated)',
            border: '1px solid var(--color-border)',
          }}
        >
          <p className="font-display" style={{ fontSize: '1.35rem' }}>
            Không tìm thấy món bánh phù hợp
          </p>
          <p style={{ color: 'var(--color-ink-muted)', marginTop: '6px' }}>
            Bạn thử từ khóa khác hoặc chọn &ldquo;Tất cả&rdquo; để xem toàn bộ menu nhé.
          </p>
        </div>
      ) : (
        <div key={`${selectedCategory}-${sortBy}`} className="product-grid">
          {filteredProducts.map((product, idx) => (
            <div
              key={product.id}
              className="animate-fade-up"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
