'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RotateCcw, Check, Plus, X } from 'lucide-react';
import { CartItem, MacaronMiniAllocation, Product, ProductFlavor } from '@/types/sweet';
import { RealisticMacaronSvg } from '@/components/brand/BrandMotifs';
import { formatVND } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { AnimatedCurrency, Reveal } from '@/components/motion/Reveal';

interface Props {
  product: Product;
  editingItem?: CartItem;
}

export function computeMacaronMiniAllocations(
  selectedFlavors: ProductFlavor[]
): MacaronMiniAllocation[] {
  const count = selectedFlavors.length;
  if (count === 0) return [];
  const gramsPerFlavor = count === 1 ? 150 : count === 2 ? 75 : 50;
  return selectedFlavors.slice(0, 3).map((f) => ({
    flavorId: f.id,
    flavorName: f.name,
    shellColor: f.shellColor,
    fillingColor: f.fillingColor,
    grams: gramsPerFlavor,
  }));
}

const MINI_PILE_POSITIONS = [
  { left: '14%', bottom: '10%', rot: -8 },
  { left: '34%', bottom: '8%', rot: 5 },
  { left: '54%', bottom: '9%', rot: -4 },
  { left: '73%', bottom: '11%', rot: 10 },
  { left: '22%', bottom: '28%', rot: 7 },
  { left: '44%', bottom: '26%', rot: -6 },
  { left: '64%', bottom: '29%', rot: 4 },
  { left: '16%', bottom: '45%', rot: -11 },
  { left: '36%', bottom: '44%', rot: 8 },
  { left: '56%', bottom: '46%', rot: -5 },
  { left: '72%', bottom: '44%', rot: 9 },
  { left: '45%', bottom: '61%', rot: -3 },
];

export function MacaronMiniScaleCustomizer({ product, editingItem }: Props) {
  const router = useRouter();
  const { addItem, replaceItem } = useCart();
  const availableFlavors = useMemo(
    () => (product.flavors || []).filter((f) => f.available),
    [product.flavors]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [displayedGrams, setDisplayedGrams] = useState<number>(0);
  const [oscillateKey, setOscillateKey] = useState<number>(0);
  const [dragOverScale, setDragOverScale] = useState<boolean>(false);
  const [draggingFlavorId, setDraggingFlavorId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (editingItem && editingItem.customization.type === 'macaron-mini') {
      setSelectedIds(editingItem.customization.allocations.map((a) => a.flavorId));
      setQuantity(editingItem.quantity);
    }
  }, [editingItem]);

  const selectedFlavors = useMemo(
    () =>
      selectedIds
        .map((id) => availableFlavors.find((f) => f.id === id))
        .filter((f): f is ProductFlavor => Boolean(f)),
    [selectedIds, availableFlavors]
  );

  const allocations = useMemo(
    () => computeMacaronMiniAllocations(selectedFlavors),
    [selectedFlavors]
  );

  const targetGrams = selectedFlavors.length > 0 ? 150 : 0;

  useEffect(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    const startVal = displayedGrams;
    const endVal = targetGrams;
    if (startVal === endVal) return;

    const duration = 460;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (endVal - startVal) * eased);
      setDisplayedGrams(current);
      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetGrams]);

  useEffect(() => {
    setOscillateKey((k) => k + 1);
  }, [selectedIds]);

  const miniVisualPieces = useMemo(() => {
    if (selectedFlavors.length === 0) return [];
    const pieces: ProductFlavor[] = [];
    const totalVisual = 12;
    const perFlavor = totalVisual / selectedFlavors.length;
    for (const f of selectedFlavors) {
      for (let i = 0; i < perFlavor; i++) {
        pieces.push(f);
      }
    }
    return pieces;
  }, [selectedFlavors]);

  const showNotice = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => {
      setFeedbackMsg((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleToggleFlavor = (flavorId: string) => {
    if (selectedIds.includes(flavorId)) {
      setSelectedIds((prev) => prev.filter((id) => id !== flavorId));
      return;
    }
    if (selectedIds.length >= 3) {
      showNotice('Hộp 150g chọn tối đa 3 vị. Nhấn MIX AGAIN hoặc bỏ 1 vị để đổi nhé.');
      return;
    }
    setSelectedIds((prev) => [...prev, flavorId]);
  };

  const handleMixAgain = () => {
    setSelectedIds([]);
    setFeedbackMsg(null);
  };

  const handleDropOnScale = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverScale(false);
    const droppedId = e.dataTransfer.getData('text/plain') || draggingFlavorId;
    setDraggingFlavorId(null);
    if (!droppedId) return;

    if (selectedIds.includes(droppedId)) return;
    if (selectedIds.length >= 3) {
      showNotice('Đã đủ 3 vị (50g mỗi vị). Nhấn MIX AGAIN để cân lại từ đầu.');
      return;
    }
    setSelectedIds((prev) => [...prev, droppedId]);
  };

  const handleSubmitToCart = () => {
    if (allocations.length === 0) {
      showNotice('Cân đang ở 0g. Bạn chọn ít nhất 1 vị cho hộp 150g nhé.');
      return;
    }

    const payload = {
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      unitLabel: product.unitLabel,
      unitPrice: product.price,
      quantity,
      thumbnail: product.primaryImage,
      customization: {
        type: 'macaron-mini' as const,
        totalGrams: 150 as const,
        allocations,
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

  const needleAngle = -55 + (displayedGrams / 150) * 100;
  const mixKey = selectedIds.join('-');

  return (
    <div className="customizer-layout">
      {/* LEFT: Electronic Scale with Cascading Tumble & Spring Physics */}
      <Reveal yOffset={20} className="customizer-sticky-col">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverScale(true);
          }}
          onDragLeave={() => setDragOverScale(false)}
          onDrop={handleDropOnScale}
          style={{
            backgroundColor: '#EFEAE0',
            borderRadius: '20px',
            padding: '24px 20px 28px',
            border: dragOverScale
              ? '1.5px dashed var(--color-chocolate)'
              : '1px solid var(--color-border-strong)',
            boxShadow: dragOverScale ? 'var(--shadow-md)' : 'var(--shadow-sm)',
            transform: dragOverScale ? 'scale(1.012)' : 'scale(1)',
            transition:
              'transform var(--motion-normal) var(--ease-spring), box-shadow var(--motion-normal) var(--ease-out)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '18px',
              paddingInline: '4px',
            }}
          >
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-ink-soft)' }}>
              Cân Macaron Mini
            </span>
            <button
              type="button"
              onClick={handleMixAgain}
              disabled={selectedIds.length === 0}
              className="btn btn-butter btn-sm"
              style={{
                padding: '6px 13px',
                fontSize: '0.76rem',
              }}
            >
              <RotateCcw size={13} /> MIX AGAIN
            </button>
          </div>

          <div
            key={oscillateKey}
            className="animate-scale-pan"
            style={{
              width: '100%',
              maxWidth: '320px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            {/* Clear Macaron Jar */}
            <div
              className={draggingFlavorId && selectedIds.length < 3 ? 'animate-slot-ready' : ''}
              style={{
                width: 'min(100%, 248px)',
                height: '158px',
                borderRadius: '16px 16px 12px 12px',
                backgroundColor: 'rgba(255, 255, 255, 0.68)',
                border: '1.5px solid rgba(23, 23, 23, 0.45)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '12px',
                  backgroundColor: '#F8F5EF',
                  borderBottom: '1px solid rgba(23, 23, 23, 0.35)',
                }}
              />

              {miniVisualPieces.length === 0 ? (
                <div
                  style={{
                    height: '144px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    textAlign: 'center',
                    color: 'var(--color-ink-muted)',
                    fontSize: '0.82rem',
                  }}
                >
                  Kéo vị bánh thả vào đây
                </div>
              ) : (
                miniVisualPieces.map((flavor, idx) => {
                  const pos = MINI_PILE_POSITIONS[idx];
                  return (
                    <div
                      key={`${mixKey}-${idx}-${flavor.id}`}
                      className="animate-mini-tumble"
                      style={{
                        position: 'absolute',
                        left: pos.left,
                        bottom: pos.bottom,
                        ['--target-rot' as string]: `${pos.rot}deg`,
                        animationDelay: `${idx * 32}ms`,
                      }}
                    >
                      <RealisticMacaronSvg
                        shellColor={flavor.shellColor}
                        shellHighlight={flavor.shellHighlight}
                        shellShadow={flavor.shellShadow}
                        fillingColor={flavor.fillingColor}
                        size={45}
                      />
                    </div>
                  );
                })
              )}
            </div>

            <div
              style={{
                width: 'min(100%, 280px)',
                height: '10px',
                borderRadius: '999px',
                backgroundColor: '#D6CFC3',
                border: '1.5px solid #171717',
                marginTop: '-2px',
              }}
            />
            <div
              style={{
                width: '64px',
                height: '12px',
                backgroundColor: '#B8B0A2',
                borderInline: '1.5px solid #171717',
              }}
            />
          </div>

          {/* Scale Body */}
          <div
            style={{
              width: '100%',
              maxWidth: '336px',
              backgroundColor: '#FBF8F2',
              borderRadius: '22px 22px 16px 16px',
              border: '1.5px solid #171717',
              boxShadow: '0 6px 0 #171717',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: '88px 1fr',
                gap: '12px',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  height: '62px',
                  borderRadius: '10px',
                  backgroundColor: '#F1ECE2',
                  border: '1px solid rgba(23,23,23,0.35)',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  paddingBottom: '6px',
                }}
              >
                <div
                  style={{
                    width: '2px',
                    height: '36px',
                    backgroundColor: '#B43838',
                    transformOrigin: 'bottom center',
                    transform: `rotate(${needleAngle}deg)`,
                    transition: 'transform 520ms var(--ease-spring)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: '3px',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#171717',
                  }}
                />
              </div>

              <div
                style={{
                  height: '62px',
                  borderRadius: '10px',
                  backgroundColor: '#1E2420',
                  padding: '8px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  color: '#D5F2DF',
                  boxShadow:
                    displayedGrams > 0
                      ? 'inset 0 0 18px rgba(185, 220, 203, 0.16)'
                      : 'none',
                  transition: 'box-shadow var(--motion-normal) ease',
                }}
              >
                <div
                  style={{
                    fontFamily: 'monospace',
                    fontSize: '1.8rem',
                    fontWeight: 700,
                    lineHeight: 1,
                    color: displayedGrams > 0 ? '#B9DCCB' : '#7A8B80',
                  }}
                >
                  {displayedGrams}g
                </div>
              </div>
            </div>

            {/* Animated Proportion Bar */}
            <div
              style={{
                height: '6px',
                width: '100%',
                borderRadius: '999px',
                backgroundColor: '#EAE4D8',
                overflow: 'hidden',
                display: 'flex',
              }}
            >
              {allocations.map((a) => (
                <div
                  key={a.flavorId}
                  style={{
                    flex: 1,
                    backgroundColor: a.shellColor,
                    transition: 'all 380ms var(--ease-out)',
                  }}
                />
              ))}
            </div>

            {allocations.length > 0 && (
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: '14px',
                  fontSize: '0.82rem',
                  color: 'var(--color-ink-soft)',
                }}
              >
                {allocations.map((a) => (
                  <span key={a.flavorId}>
                    {a.flavorName} — <strong>{a.grams}g</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '8px',
          }}
        >
          {product.galleryImages.map((img, i) => (
            <div key={i} className="editorial-frame" style={{ aspectRatio: '16 / 10', borderRadius: '8px' }}>
              <img src={img} alt={`${product.name} ${i + 1}`} />
            </div>
          ))}
        </div>
      </Reveal>

      {/* RIGHT: Info & Flavor Selection */}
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
              / {product.unitLabel}
            </span>
          </div>
          <p style={{ marginTop: '12px', color: 'var(--color-ink-soft)', fontSize: '0.96rem', lineHeight: 1.6 }}>
            {product.editorialDescription}
          </p>
        </div>

        {allocations.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {allocations.map((alloc) => (
              <span
                key={alloc.flavorId}
                className="animate-pop"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-cream-elevated)',
                  border: '1px solid var(--color-border-strong)',
                  fontSize: '0.85rem',
                }}
              >
                <span
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: alloc.shellColor,
                    border: '1px solid rgba(23,23,23,0.4)',
                  }}
                />
                <span>
                  {alloc.flavorName} — <strong>{alloc.grams}g</strong>
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleFlavor(alloc.flavorId)}
                  aria-label={`Bỏ vị ${alloc.flavorName}`}
                  style={{ border: 'none', background: 'none', display: 'inline-flex', color: 'var(--color-ink-muted)' }}
                >
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        )}

        {feedbackMsg && (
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
            {feedbackMsg}
          </div>
        )}

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '0.96rem', fontWeight: 700 }}>Chọn vị để cân</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>Tối đa 3 vị</span>
          </div>

          <div className="flavor-grid-2col">
            {availableFlavors.map((flavor) => {
              const isSelected = selectedIds.includes(flavor.id);
              const alloc = allocations.find((a) => a.flavorId === flavor.id);
              return (
                <div
                  key={flavor.id}
                  draggable
                  onDragStart={(e) => {
                    setDraggingFlavorId(flavor.id);
                    e.dataTransfer.setData('text/plain', flavor.id);
                    e.dataTransfer.effectAllowed = 'copyMove';
                  }}
                  onDragEnd={() => setDraggingFlavorId(null)}
                  onClick={() => handleToggleFlavor(flavor.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleToggleFlavor(flavor.id);
                    }
                  }}
                  className="flavor-tile"
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    backgroundColor: isSelected
                      ? 'var(--color-mint-soft)'
                      : 'var(--color-cream-elevated)',
                    border: isSelected ? '2px solid var(--color-ink)' : '1px solid var(--color-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    cursor: 'grab',
                    userSelect: 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <RealisticMacaronSvg
                      shellColor={flavor.shellColor}
                      shellHighlight={flavor.shellHighlight}
                      shellShadow={flavor.shellShadow}
                      fillingColor={flavor.fillingColor}
                      size={46}
                    />
                    <span
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        backgroundColor: isSelected ? 'var(--color-ink)' : 'transparent',
                        color: isSelected ? 'var(--color-cream)' : 'var(--color-ink-muted)',
                        border: '1px solid var(--color-border-strong)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all var(--motion-fast) var(--ease-spring)',
                      }}
                    >
                      {isSelected ? <Check size={13} /> : <Plus size={13} />}
                    </span>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '4px' }}>
                      <strong style={{ fontSize: '0.92rem' }}>{flavor.name}</strong>
                      {alloc && (
                        <span style={{ fontSize: '0.78rem', color: 'var(--color-chocolate)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {alloc.grams}g
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)', marginTop: '2px' }}>
                      {flavor.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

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
            onClick={handleSubmitToCart}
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
