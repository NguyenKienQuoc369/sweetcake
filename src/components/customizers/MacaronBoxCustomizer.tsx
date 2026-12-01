'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Plus, X } from 'lucide-react';
import { CartItem, MacaronBoxAllocation, Product, ProductFlavor } from '@/types/sweet';
import { RealisticMacaronSvg } from '@/components/brand/BrandMotifs';
import { formatVND } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { AnimatedCurrency, Reveal } from '@/components/motion/Reveal';

interface Props {
  product: Product;
  editingItem?: CartItem;
}

export function computeMacaronBoxAllocations(
  selectedFlavors: ProductFlavor[]
): MacaronBoxAllocation[] {
  const count = selectedFlavors.length;
  if (count === 0) return [];
  const perFlavor = count === 1 ? 6 : count === 2 ? 3 : 2;
  return selectedFlavors.slice(0, 3).map((f) => ({
    flavorId: f.id,
    flavorName: f.name,
    shellColor: f.shellColor,
    fillingColor: f.fillingColor,
    count: perFlavor,
  }));
}

export function MacaronBoxCustomizer({ product, editingItem }: Props) {
  const router = useRouter();
  const { addItem, replaceItem } = useCart();
  const availableFlavors = useMemo(
    () => (product.flavors || []).filter((f) => f.available),
    [product.flavors]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [dragOverBox, setDragOverBox] = useState(false);
  const [dragOverSlotIdx, setDragOverSlotIdx] = useState<number | null>(null);
  const [draggingFlavorId, setDraggingFlavorId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [addedSuccess, setAddedSuccess] = useState(false);

  useEffect(() => {
    if (editingItem && editingItem.customization.type === 'macaron-box') {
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
    () => computeMacaronBoxAllocations(selectedFlavors),
    [selectedFlavors]
  );

  const sixCompartments = useMemo(() => {
    const slots: (ProductFlavor | null)[] = [];
    for (const flavor of selectedFlavors) {
      const copies = selectedFlavors.length === 1 ? 6 : selectedFlavors.length === 2 ? 3 : 2;
      for (let i = 0; i < copies; i++) {
        slots.push(flavor);
      }
    }
    while (slots.length < 6) {
      slots.push(null);
    }
    return slots.slice(0, 6);
  }, [selectedFlavors]);

  const showTransientNotice = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => {
      setFeedbackMsg((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleAddOrToggleFlavor = (flavorId: string) => {
    if (selectedIds.includes(flavorId)) {
      setSelectedIds((prev) => prev.filter((id) => id !== flavorId));
      return;
    }
    if (selectedIds.length >= 3) {
      showTransientNotice('Một hộp chọn tối đa 3 vị. Bạn bỏ bớt 1 vị hoặc kéo đè lên ô bánh muốn đổi nhé.');
      return;
    }
    setSelectedIds((prev) => [...prev, flavorId]);
  };

  const handleReplaceFlavorAt = (targetFlavorId: string, incomingFlavorId: string) => {
    if (targetFlavorId === incomingFlavorId) return;
    if (selectedIds.includes(incomingFlavorId)) {
      setSelectedIds((prev) => {
        const next = [...prev];
        const idxA = next.indexOf(targetFlavorId);
        const idxB = next.indexOf(incomingFlavorId);
        if (idxA !== -1 && idxB !== -1) {
          [next[idxA], next[idxB]] = [next[idxB], next[idxA]];
        }
        return next;
      });
      return;
    }
    setSelectedIds((prev) => prev.map((id) => (id === targetFlavorId ? incomingFlavorId : id)));
  };

  const handleRotateOrder = () => {
    if (selectedIds.length < 2) return;
    setSelectedIds((prev) => [...prev.slice(1), prev[0]]);
  };

  const handleReset = () => {
    setSelectedIds([]);
    setFeedbackMsg(null);
  };

  const handleDropOnBox = (e: React.DragEvent, compartmentIndex?: number) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverBox(false);
    setDragOverSlotIdx(null);

    const droppedId = e.dataTransfer.getData('text/plain') || draggingFlavorId;
    setDraggingFlavorId(null);
    if (!droppedId) return;

    if (
      selectedIds.length >= 3 &&
      !selectedIds.includes(droppedId) &&
      compartmentIndex !== undefined &&
      sixCompartments[compartmentIndex]
    ) {
      const targetFlavor = sixCompartments[compartmentIndex]!;
      handleReplaceFlavorAt(targetFlavor.id, droppedId);
      return;
    }

    if (selectedIds.includes(droppedId)) return;

    if (selectedIds.length >= 3) {
      showTransientNotice('Hộp đã đủ 3 vị (2–2–2). Hãy thả trực tiếp vào ô bánh muốn đổi vị.');
      return;
    }

    setSelectedIds((prev) => [...prev, droppedId]);
  };

  const handleSubmitToCart = () => {
    if (allocations.length === 0) {
      showTransientNotice('Bạn chọn ít nhất 1 vị cho hộp bánh nhé.');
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
        type: 'macaron-box' as const,
        totalPieces: 6 as const,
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

  // Unique signature key so changing combination triggers staggered drop choreography
  const mixSignature = selectedIds.join('-');

  return (
    <div className="customizer-layout">
      {/* LEFT: Interactive Box of 6 with Tactile Depth & Drop Choreography */}
      <Reveal yOffset={20} className="customizer-sticky-col">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverBox(true);
          }}
          onDragLeave={() => setDragOverBox(false)}
          onDrop={(e) => handleDropOnBox(e)}
          style={{
            backgroundColor: '#EFE9DE',
            borderRadius: '20px',
            padding: '24px 20px 26px',
            border: dragOverBox
              ? '1.5px dashed var(--color-chocolate)'
              : '1px solid var(--color-border-strong)',
            boxShadow: dragOverBox ? 'var(--shadow-md)' : 'var(--shadow-sm)',
            transform: dragOverBox ? 'scale(1.012)' : 'scale(1)',
            transition:
              'transform var(--motion-normal) var(--ease-spring), box-shadow var(--motion-normal) var(--ease-out), border-color var(--motion-fast) ease',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              marginBottom: '14px',
              paddingInline: '4px',
            }}
          >
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-ink-soft)' }}>
              Hộp 6 bánh
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
              Đã chọn {selectedFlavors.length}/3 vị
            </span>
          </div>

          <div
            style={{
              backgroundColor: '#FAF6EE',
              borderRadius: '16px',
              padding: 'clamp(12px, 3vw, 18px)',
              border: '1.5px solid #D8CEBE',
              boxShadow: 'inset 0 5px 14px rgba(104, 70, 56, 0.09), 0 6px 0 #D8CEBE',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 'clamp(8px, 2vw, 12px)',
              }}
            >
              {sixCompartments.map((slotFlavor, idx) => {
                const isSlotHighlighted = dragOverSlotIdx === idx;
                const isReadyForDrop = Boolean(draggingFlavorId) && (!slotFlavor || selectedIds.length >= 3);
                return (
                  <div
                    key={idx}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDragOverSlotIdx(idx);
                    }}
                    onDragLeave={() => setDragOverSlotIdx(null)}
                    onDrop={(e) => handleDropOnBox(e, idx)}
                    className={isReadyForDrop ? 'animate-slot-ready' : ''}
                    style={{
                      aspectRatio: '1 / 1',
                      borderRadius: '12px',
                      backgroundColor: isSlotHighlighted ? '#FAF0C6' : '#F3EEE3',
                      border: isSlotHighlighted
                        ? '1.5px dashed var(--color-ink)'
                        : '1px solid rgba(104, 70, 56, 0.14)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '6px',
                      transform: isSlotHighlighted ? 'scale(1.04)' : 'scale(1)',
                      transition:
                        'transform var(--motion-fast) var(--ease-spring), background-color var(--motion-fast) ease',
                    }}
                  >
                    {slotFlavor ? (
                      <div
                        key={`${mixSignature}-${idx}-${slotFlavor.id}`}
                        className="animate-macaron-drop"
                        style={{
                          animationDelay: `${idx * 45}ms`,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '2px',
                        }}
                      >
                        <div style={{ width: '100%', maxWidth: '72px', display: 'flex', justifyContent: 'center' }}>
                          <RealisticMacaronSvg
                            shellColor={slotFlavor.shellColor}
                            shellHighlight={slotFlavor.shellHighlight}
                            shellShadow={slotFlavor.shellShadow}
                            fillingColor={slotFlavor.fillingColor}
                            size={68}
                            view="top-angled"
                          />
                        </div>
                        <span style={{ fontSize: '0.72rem', color: 'var(--color-ink-soft)' }}>
                          {slotFlavor.name}
                        </span>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.74rem', color: 'var(--color-ink-muted)', opacity: 0.65 }}>
                        Ô {idx + 1}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              marginTop: '16px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              paddingInline: '4px',
            }}
          >
            <div style={{ fontSize: '0.84rem', color: 'var(--color-ink-soft)' }}>
              {allocations.length === 0 && 'Kéo vị bánh vào hộp hoặc chạm để chọn'}
              {allocations.length > 0 &&
                allocations.map((a) => `${a.flavorName} (${a.count})`).join(' · ')}
            </div>

            {selectedIds.length > 0 && (
              <div style={{ display: 'flex', gap: '14px', fontSize: '0.82rem' }}>
                {selectedIds.length >= 2 && (
                  <button
                    type="button"
                    onClick={handleRotateOrder}
                    className="editorial-link"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-ink-soft)',
                      fontSize: '0.82rem',
                    }}
                  >
                    Đổi thứ tự
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="editorial-link"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-ink-soft)',
                    fontSize: '0.82rem',
                  }}
                >
                  Chọn lại
                </button>
              </div>
            )}
          </div>
        </div>
      </Reveal>

      {/* RIGHT: Product Info & Flavors */}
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
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              paddingBottom: '4px',
            }}
          >
            {allocations.map((alloc) => (
              <span
                key={alloc.flavorId}
                className="animate-pop"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const incoming = e.dataTransfer.getData('text/plain') || draggingFlavorId;
                  if (incoming) handleReplaceFlavorAt(alloc.flavorId, incoming);
                }}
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
                  {alloc.flavorName}: <strong>{alloc.count} cái</strong>
                </span>
                <button
                  type="button"
                  onClick={() => handleAddOrToggleFlavor(alloc.flavorId)}
                  aria-label={`Bỏ vị ${alloc.flavorName}`}
                  style={{
                    border: 'none',
                    background: 'none',
                    display: 'inline-flex',
                    color: 'var(--color-ink-muted)',
                  }}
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
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: '12px',
            }}
          >
            <h2 style={{ fontSize: '0.96rem', fontWeight: 700 }}>Chọn vị bánh</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
              Tối đa 3 vị
            </span>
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
                  onClick={() => handleAddOrToggleFlavor(flavor.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleAddOrToggleFlavor(flavor.id);
                    }
                  }}
                  className="flavor-tile"
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    backgroundColor: isSelected
                      ? 'var(--color-pink-soft)'
                      : 'var(--color-cream-elevated)',
                    border: isSelected
                      ? '2px solid var(--color-ink)'
                      : '1px solid var(--color-border)',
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
                          {alloc.count}&nbsp;cái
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
