'use client';

import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Product } from '@/types/sweet';
import { formatVND } from '@/lib/format';
import { Reveal } from '@/components/motion/Reveal';
import { DirectContactActionPanel } from '@/components/shop/DirectContactActionPanel';

interface Props {
  product: Product;
}

export function CanneleCustomizer({ product }: Props) {
  const availableFlavors = useMemo(
    () => (product.flavors || []).filter((f) => f.available),
    [product.flavors]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>(
    availableFlavors[0] ? [availableFlavors[0].id] : []
  );
  const [quantity, setQuantity] = useState<number>(2);
  const [notice, setNotice] = useState<string | null>(null);

  const toggleFlavor = (flavorId: string) => {
    setNotice(null);
    if (selectedIds.includes(flavorId)) {
      setSelectedIds((prev) => prev.filter((id) => id !== flavorId));
      return;
    }
    if (selectedIds.length >= 2) {
      setNotice('Cannelé chọn tối đa 2 vị.');
      return;
    }
    setSelectedIds((prev) => [...prev, flavorId]);
  };

  const summaryText = useMemo(() => {
    const names = selectedIds
      .map((id) => availableFlavors.find((f) => f.id === id)?.name)
      .filter(Boolean)
      .join(' + ');
    return `Chào SWEET, mình muốn hỏi bánh Cannelé — Số lượng: ${quantity} cái (${names || 'Truyền thống'}).`;
  }, [selectedIds, availableFlavors, quantity]);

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
          <p style={{ marginTop: '12px', color: 'var(--color-ink-soft)', fontSize: '0.96rem', lineHeight: 1.6 }}>
            {product.editorialDescription}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <h2 style={{ fontSize: '0.96rem', fontWeight: 700 }}>
              Hương vị ({selectedIds.length}/2)
            </h2>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="editorial-link"
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '0.8rem',
                  color: 'var(--color-ink-muted)',
                }}
              >
                Chọn lại
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
            {availableFlavors.map((flavor) => {
              const selected = selectedIds.includes(flavor.id);
              return (
                <button
                  key={flavor.id}
                  type="button"
                  onClick={() => toggleFlavor(flavor.id)}
                  className="flavor-tile"
                  style={{
                    textAlign: 'left',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    backgroundColor: selected
                      ? 'var(--color-chocolate-soft)'
                      : 'var(--color-cream-elevated)',
                    border: selected
                      ? '2px solid var(--color-ink)'
                      : '1px solid var(--color-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        backgroundColor: flavor.shellColor,
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <strong style={{ fontSize: '0.94rem', display: 'block' }}>{flavor.name}</strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
                        {flavor.subtitle}
                      </span>
                    </div>
                  </div>
                  <span
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      backgroundColor: selected ? 'var(--color-ink)' : 'transparent',
                      color: selected ? 'var(--color-cream)' : 'transparent',
                      border: '1px solid var(--color-border-strong)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      transition: 'all var(--motion-fast) var(--ease-spring)',
                    }}
                  >
                    <Check size={13} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className="animate-fade-up"
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-butter-soft)',
              fontSize: '0.86rem',
            }}
          >
            {notice}
          </div>
        )}

        <DirectContactActionPanel
          unitPrice={product.price}
          quantity={quantity}
          onChangeQuantity={setQuantity}
          inStock={product.inStock}
          storageGuide={product.storageGuide}
          summaryTextToCopy={summaryText}
          onBeforeCopyValidate={() => {
            if (selectedIds.length === 0) {
              setNotice('Bạn chọn thử ít nhất 1 vị trước khi sao chép nhé.');
              return false;
            }
            return true;
          }}
        />
      </Reveal>
    </div>
  );
}
