'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
import { CartItem, Product } from '@/types/sweet';
import { formatVND } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { AnimatedCurrency, Reveal } from '@/components/motion/Reveal';

interface Props {
  product: Product;
  editingItem?: CartItem;
}

export function CanneleCustomizer({ product, editingItem }: Props) {
  const router = useRouter();
  const { addItem, replaceItem } = useCart();
  const availableFlavors = useMemo(
    () => (product.flavors || []).filter((f) => f.available),
    [product.flavors]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>(
    availableFlavors[0] ? [availableFlavors[0].id] : []
  );
  const [quantity, setQuantity] = useState<number>(2);
  const [notice, setNotice] = useState<string | null>(null);
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (editingItem && editingItem.customization.type === 'cannele') {
      setSelectedIds(editingItem.customization.selectedFlavors.map((f) => f.flavorId));
      setQuantity(editingItem.quantity);
    }
  }, [editingItem]);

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

  const handleSubmit = () => {
    if (selectedIds.length === 0) {
      setNotice('Bạn chọn ít nhất 1 vị Cannelé nhé.');
      return;
    }

    const selectedFlavors = selectedIds
      .map((id) => availableFlavors.find((f) => f.id === id))
      .filter((f): f is NonNullable<typeof f> => Boolean(f))
      .map((f) => ({ flavorId: f.id, flavorName: f.name }));

    const payload = {
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      unitLabel: product.unitLabel,
      unitPrice: product.price,
      quantity,
      thumbnail: product.primaryImage,
      customization: {
        type: 'cannele' as const,
        selectedFlavors,
      },
    };

    if (editingItem) {
      replaceItem(editingItem.cartItemId, payload);
      router.push('/cart');
      return;
    }

    addItem(payload, true);
    setAddedSuccess(true);
    window.setTimeout(() => setAddedSuccess(false), 1800);
  };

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
          <img src={product.primaryImage} alt={product.name} />
        </div>
      </Reveal>

      <Reveal delayMs={90} yOffset={20} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div>
          <h1 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
            {product.name}
          </h1>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '8px' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>
              {formatVND(product.price)}
            </span>
            <span style={{ color: 'var(--color-ink-muted)', fontSize: '0.92rem' }}>
              / {product.unitLabel}
            </span>
          </div>
          <p style={{ marginTop: '12px', color: 'var(--color-ink-soft)', fontSize: '0.96rem', lineHeight: 1.6 }}>
            {product.editorialDescription}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <h2 style={{ fontSize: '0.96rem', fontWeight: 700 }}>
              Chọn vị ({selectedIds.length}/2)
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

        <div
          style={{
            paddingTop: '18px',
            borderTop: '1px solid var(--color-border-strong)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                border: '1px solid var(--color-border-strong)',
                borderRadius: '8px',
                backgroundColor: 'var(--color-cream-elevated)',
              }}
            >
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                style={{ width: '40px', height: '40px', border: 'none', background: 'none', fontSize: '1.1rem' }}
              >
                −
              </button>
              <span key={quantity} className="animate-pop" style={{ minWidth: '36px', textAlign: 'center', fontWeight: 600 }}>
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                style={{ width: '40px', height: '40px', border: 'none', background: 'none', fontSize: '1.1rem' }}
              >
                +
              </button>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)', marginRight: '8px' }}>
                Tạm tính
              </span>
              <AnimatedCurrency
                value={product.price * quantity}
                formatter={formatVND}
                style={{ fontSize: '1.45rem', fontWeight: 700 }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!product.inStock}
            className="btn btn-primary"
            style={{ width: '100%', paddingBlock: '14px', fontSize: '0.96rem' }}
          >
            {!product.inStock
              ? 'Tạm hết bánh'
              : editingItem
              ? 'Lưu thay đổi'
              : addedSuccess
              ? 'Đã thêm vào giỏ hàng ✓'
              : 'Thêm vào giỏ hàng'}
          </button>

          <p style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
            {product.storageGuide}
          </p>
        </div>
      </Reveal>
    </div>
  );
}
