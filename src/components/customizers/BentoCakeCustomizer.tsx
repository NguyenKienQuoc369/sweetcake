'use client';

import React, { useMemo, useState } from 'react';
import { Check, MessageCircle, ZoomIn, X } from 'lucide-react';
import { BENTO_DESIGNS } from '@/data/catalog';
import { Product } from '@/types/sweet';
import { formatVND } from '@/lib/format';
import { Reveal } from '@/components/motion/Reveal';
import { DirectContactActionPanel } from '@/components/shop/DirectContactActionPanel';

interface Props {
  product: Product;
}

export function BentoCakeCustomizer({ product }: Props) {
  const [mode, setMode] = useState<'preset' | 'custom'>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(BENTO_DESIGNS[0].id);
  const [cakeMessage, setCakeMessage] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const activePreset =
    BENTO_DESIGNS.find((d) => d.id === selectedPresetId) || BENTO_DESIGNS[0];

  const summaryText = useMemo(() => {
    const samplePart =
      mode === 'preset'
        ? activePreset.code
        : 'Mẫu riêng (mình nhắn chi tiết / gửi mẫu cho tiệm nhé)';
    const msgPart = cakeMessage.trim() ? ` | Chữ trên bánh: "${cakeMessage.trim()}"` : '';
    const notePart = customerNotes.trim() ? ` | Yêu cầu: ${customerNotes.trim()}` : '';
    return `Chào SWEET, mình muốn hỏi Bento Cake (x${quantity}) — ${samplePart}${msgPart}${notePart}.`;
  }, [mode, activePreset, cakeMessage, customerNotes, quantity]);

  return (
    <div className="customizer-layout">
      {/* LEFT: Clean 4:5 Photo Preview */}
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
            key={activePreset.image}
            src={activePreset.image}
            alt={`Bento Cake ${activePreset.code}`}
            className="animate-bento-swap"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />

          <button
            type="button"
            onClick={() => setLightboxImage(activePreset.image)}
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
          <strong style={{ color: 'var(--color-ink)' }}>
            {mode === 'preset' ? activePreset.code : 'Tư vấn mẫu riêng cùng tiệm'}
          </strong>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
            Ảnh thực tế tại tiệm
          </span>
        </div>
      </Reveal>

      {/* RIGHT: Sample Number Selector or Custom Sample Option */}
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

        {/* Mode Switcher: 15 Numbered Presets vs Direct Custom Message */}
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
            onClick={() => setMode('preset')}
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
            Chọn mẫu có sẵn (01–15)
          </button>

          <button
            type="button"
            onClick={() => setMode('custom')}
            style={{
              padding: '12px 8px',
              border: 'none',
              backgroundColor: 'transparent',
              fontWeight: mode === 'custom' ? 700 : 500,
              color: mode === 'custom' ? 'var(--color-ink)' : 'var(--color-ink-muted)',
              fontSize: '0.92rem',
              transition: 'color var(--motion-fast) ease',
            }}
          >
            Nhắn mẫu riêng cho tiệm
          </button>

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
                      textAlign: 'center',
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
                        alt={`Bento Cake ${design.code}`}
                        loading="lazy"
                        decoding="async"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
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
                    <div style={{ padding: '7px 8px' }}>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          fontWeight: selected ? 700 : 600,
                          color: 'var(--color-ink)',
                        }}
                      >
                        {design.code}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div
            className="animate-fade-up"
            style={{
              padding: '18px 20px',
              borderRadius: '14px',
              backgroundColor: 'var(--color-pink-soft)',
              border: '1px solid var(--color-border-strong)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.95rem' }}>
              <MessageCircle size={18} color="var(--color-chocolate)" />
              <span>Gửi mẫu bánh riêng trực tiếp cho SWEET</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--color-ink-soft)', lineHeight: 1.55 }}>
              Nếu bạn đã có sẵn hình mẫu yêu thích hoặc muốn vẽ theo ý tưởng riêng, bạn chỉ cần ghi
              nháp lời chúc / yêu cầu ở dưới rồi bấm nhắn qua <strong>Facebook</strong> hoặc{' '}
              <strong>Zalo (035&nbsp;566&nbsp;4768)</strong> để gửi hình và trao đổi trực tiếp với tụi mình&nbsp;nhé.
            </p>
          </div>
        )}

        {/* Optional Note Drafting Helper */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="field-group">
            <label htmlFor="bento-message" className="field-label">
              Chữ muốn viết lên mặt bánh (Tùy chọn)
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
              {mode === 'custom'
                ? 'Mô tả mẫu riêng / tông màu muốn hỏi tiệm'
                : 'Ghi chú màu sắc / nến muốn hỏi thêm'}
            </label>
            <textarea
              id="bento-notes"
              rows={2}
              maxLength={240}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder={
                mode === 'custom'
                  ? 'Ví dụ: Nền kem trắng, vẽ chú cún nhỏ, mình gửi kèm ảnh mẫu qua tin nhắn...'
                  : 'Ghi chú màu kem, nến hoặc yêu cầu riêng...'
              }
              className="field-textarea"
            />
          </div>
        </div>

        <DirectContactActionPanel
          unitPrice={product.price}
          quantity={quantity}
          onChangeQuantity={setQuantity}
          inStock={product.inStock}
          storageGuide={product.storageGuide}
          summaryTextToCopy={summaryText}
        />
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
