'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Check, Trash2, ZoomIn, X } from 'lucide-react';
import { BENTO_DESIGNS } from '@/data/catalog';
import { CartItem, Product } from '@/types/sweet';
import { formatVND } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { AnimatedCurrency, Reveal } from '@/components/motion/Reveal';

interface Props {
  product: Product;
  editingItem?: CartItem;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ'));
      img.onload = () => {
        const maxDim = 850;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function BentoCakeCustomizer({ product, editingItem }: Props) {
  const router = useRouter();
  const { addItem, replaceItem } = useCart();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<'preset' | 'upload'>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(BENTO_DESIGNS[0].id);
  const [uploadedImageDataUrl, setUploadedImageDataUrl] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [cakeMessage, setCakeMessage] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (editingItem && editingItem.customization.type === 'bento-cake') {
      const c = editingItem.customization;
      setMode(c.mode);
      if (c.presetDesignId) setSelectedPresetId(c.presetDesignId);
      if (c.uploadedImageDataUrl) setUploadedImageDataUrl(c.uploadedImageDataUrl);
      if (c.uploadedFileName) setUploadedFileName(c.uploadedFileName);
      setCakeMessage(c.cakeMessage || '');
      setCustomerNotes(c.customerNotes || '');
      setQuantity(editingItem.quantity);
    }
  }, [editingItem]);

  const activePreset =
    BENTO_DESIGNS.find((d) => d.id === selectedPresetId) || BENTO_DESIGNS[0];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Vui lòng chọn tệp hình ảnh (JPG, PNG, WEBP).');
      return;
    }
    try {
      setErrorMsg(null);
      const dataUrl = await compressImageToDataUrl(file);
      setUploadedImageDataUrl(dataUrl);
      setUploadedFileName(file.name);
    } catch {
      setErrorMsg('Không thể đọc ảnh này. Bạn vui lòng thử một tấm ảnh khác nhé.');
    } finally {
      e.target.value = '';
    }
  };

  const handleClearUpload = () => {
    setUploadedImageDataUrl('');
    setUploadedFileName('');
  };

  const handleSubmitToCart = () => {
    setErrorMsg(null);

    if (mode === 'upload' && !uploadedImageDataUrl) {
      setErrorMsg('Vui lòng tải ảnh mẫu lên hoặc chuyển sang chọn mẫu có sẵn.');
      return;
    }

    const thumbnail =
      mode === 'preset' ? activePreset.image : uploadedImageDataUrl || product.primaryImage;

    const payload = {
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      unitLabel: product.unitLabel,
      unitPrice: product.price,
      quantity,
      thumbnail,
      customization:
        mode === 'preset'
          ? {
              type: 'bento-cake' as const,
              mode: 'preset' as const,
              presetDesignId: activePreset.id,
              presetDesignCode: activePreset.code,
              presetDesignName: activePreset.name,
              presetImage: activePreset.image,
              cakeMessage: cakeMessage.trim() || undefined,
              customerNotes: customerNotes.trim() || undefined,
            }
          : {
              type: 'bento-cake' as const,
              mode: 'upload' as const,
              uploadedImageDataUrl,
              uploadedFileName: uploadedFileName || 'reference-cake.jpg',
              cakeMessage: cakeMessage.trim() || undefined,
              customerNotes: customerNotes.trim() || undefined,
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

  const mainPreviewImage =
    mode === 'preset'
      ? activePreset.image
      : uploadedImageDataUrl || activePreset.image;

  return (
    <div className="customizer-layout">
      {/* LEFT: Clean Unobstructed 4:5 Photo Preview with Smooth Crossfade */}
      <Reveal yOffset={20} className="customizer-sticky-col">
        <div
          style={{
            position: 'relative',
            borderRadius: '18px',
            overflow: 'hidden',
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-cream-elevated)',
            aspectRatio: '4 / 5',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <img
            key={mainPreviewImage}
            src={mainPreviewImage}
            alt={mode === 'preset' ? activePreset.name : 'Ảnh mẫu Bento tham khảo'}
            className="animate-bento-swap"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />

          <button
            type="button"
            onClick={() => setLightboxImage(mainPreviewImage)}
            aria-label="Phóng to ảnh bánh"
            style={{
              position: 'absolute',
              bottom: '14px',
              right: '14px',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'rgba(248, 245, 239, 0.9)',
              color: 'var(--color-ink)',
              border: '1px solid var(--color-border-strong)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'transform var(--motion-fast) var(--ease-spring)',
            }}
          >
            <ZoomIn size={16} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            fontSize: '0.88rem',
            color: 'var(--color-ink-soft)',
            paddingInline: '2px',
          }}
        >
          {mode === 'preset' ? (
            <>
              <span>
                {activePreset.code} —{' '}
                <strong style={{ color: 'var(--color-ink)' }}>{activePreset.name}</strong>
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
                Ảnh thực tế tại tiệm
              </span>
            </>
          ) : (
            <span>
              {uploadedImageDataUrl ? 'Ảnh mẫu bạn đã tải lên' : 'Chọn hoặc tải ảnh mẫu bánh'}
            </span>
          )}
        </div>
      </Reveal>

      {/* RIGHT: Option A vs Option B Customizer */}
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

        {/* Mode Switcher with Sliding Active Indicator */}
        <div
          style={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            borderBottom: '1px solid var(--color-border-strong)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('preset');
              setErrorMsg(null);
            }}
            style={{
              padding: '12px 8px',
              border: 'none',
              backgroundColor: 'transparent',
              fontWeight: mode === 'preset' ? 700 : 500,
              color: mode === 'preset' ? 'var(--color-ink)' : 'var(--color-ink-muted)',
              fontSize: '0.92rem',
              transition: 'color var(--motion-fast) ease',
            }}
          >
            Chọn mẫu có sẵn
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('upload');
              setErrorMsg(null);
            }}
            style={{
              padding: '12px 8px',
              border: 'none',
              backgroundColor: 'transparent',
              fontWeight: mode === 'upload' ? 700 : 500,
              color: mode === 'upload' ? 'var(--color-ink)' : 'var(--color-ink-muted)',
              fontSize: '0.92rem',
              transition: 'color var(--motion-fast) ease',
            }}
          >
            Gửi ảnh mẫu riêng
          </button>

          {/* Animated Sliding Underline */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: -1,
              left: 0,
              width: '50%',
              height: '2px',
              backgroundColor: 'var(--color-ink)',
              transform: mode === 'preset' ? 'translateX(0%)' : 'translateX(100%)',
              transition: 'transform 300ms var(--ease-out)',
            }}
          />
        </div>

        {/* OPTION A: Gallery of 15 Real SWEET Bento Designs */}
        {mode === 'preset' ? (
          <div className="animate-fade-up">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '10px',
                maxHeight: '420px',
                overflowY: 'auto',
                padding: '2px 4px 4px 2px',
              }}
            >
              {BENTO_DESIGNS.map((design) => {
                const selected = design.id === selectedPresetId;
                return (
                  <button
                    key={design.id}
                    type="button"
                    onClick={() => setSelectedPresetId(design.id)}
                    className="flavor-tile"
                    style={{
                      textAlign: 'left',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      backgroundColor: 'var(--color-cream-elevated)',
                      border: selected
                        ? '2px solid var(--color-ink)'
                        : '1px solid var(--color-border)',
                      position: 'relative',
                      padding: 0,
                    }}
                  >
                    <div style={{ aspectRatio: '1 / 1', overflow: 'hidden', position: 'relative' }}>
                      <img
                        src={design.image}
                        alt={`${design.code} ${design.name}`}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transition: 'transform 450ms var(--ease-out)',
                        }}
                      />
                      {selected && (
                        <span
                          className="animate-pop"
                          style={{
                            position: 'absolute',
                            top: '8px',
                            right: '8px',
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--color-ink)',
                            color: 'var(--color-cream)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Check size={13} />
                        </span>
                      )}
                    </div>
                    <div style={{ padding: '8px 10px' }}>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: selected ? 700 : 500,
                          color: 'var(--color-ink)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {design.code} · {design.name}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* OPTION B: Upload Your Reference */
          <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />

            {!uploadedImageDataUrl ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                }}
                className="flavor-tile"
                style={{
                  border: '1.5px dashed var(--color-border-strong)',
                  borderRadius: '14px',
                  padding: '32px 20px',
                  textAlign: 'center',
                  backgroundColor: 'var(--color-cream-elevated)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Upload size={22} color="var(--color-ink-soft)" />
                <div>
                  <strong style={{ fontSize: '0.94rem', display: 'block' }}>
                    Tải ảnh mẫu bánh từ máy
                  </strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
                    JPG, PNG hoặc WEBP
                  </span>
                </div>
              </div>
            ) : (
              <div
                className="animate-fade-up"
                style={{
                  padding: '14px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--color-cream-elevated)',
                  border: '1px solid var(--color-border-strong)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                }}
              >
                <img
                  src={uploadedImageDataUrl}
                  alt="Ảnh mẫu đã tải lên"
                  style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '10px',
                    objectFit: 'cover',
                    border: '1px solid var(--color-border)',
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {uploadedFileName}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn btn-outline btn-sm"
                      style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                    >
                      Đổi ảnh
                    </button>
                    <button
                      type="button"
                      onClick={handleClearUpload}
                      className="btn btn-outline btn-sm"
                      style={{
                        padding: '5px 12px',
                        fontSize: '0.78rem',
                        color: 'var(--color-error)',
                      }}
                    >
                      <Trash2 size={13} /> Xóa
                    </button>
                  </div>
                </div>
              </div>
            )}

            <p style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)', lineHeight: 1.5 }}>
              Vì bánh được vẽ kem thủ công nên thành phẩm sẽ mang nét riêng của tiệm, gần khoảng
              85–90% so với ảnh mẫu bạn gửi&nbsp;nhé.
            </p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="field-group">
            <label htmlFor="bento-message" className="field-label">
              Chữ viết lên bánh (Tùy chọn)
            </label>
            <input
              id="bento-message"
              type="text"
              maxLength={28}
              value={cakeMessage}
              onChange={(e) => setCakeMessage(e.target.value)}
              placeholder="Ví dụ: Happy Birthday, Love you..."
              className="field-input"
            />
          </div>

          <div className="field-group">
            <label htmlFor="bento-notes" className="field-label">
              Ghi chú trang trí
            </label>
            <textarea
              id="bento-notes"
              rows={3}
              maxLength={240}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="Ghi chú màu kem, nến hoặc yêu cầu riêng nếu có..."
              className="field-textarea"
            />
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="animate-fade-up"
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-error-bg)',
              color: 'var(--color-error)',
              fontSize: '0.86rem',
            }}
          >
            {errorMsg}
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

      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            backgroundColor: 'rgba(23, 23, 23, 0.82)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Đóng xem trước"
            style={{
              position: 'fixed',
              top: '20px',
              right: '20px',
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              backgroundColor: '#FFFFFF',
              border: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={20} />
          </button>
          <img
            src={lightboxImage}
            alt="Xem lớn Bento Cake"
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-in"
            style={{
              maxHeight: '86vh',
              maxWidth: '92vw',
              borderRadius: '14px',
              objectFit: 'contain',
            }}
          />
        </div>
      )}
    </div>
  );
}
