'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Phone, MessageCircle, Copy, Check, MapPin } from 'lucide-react';
import { formatVND } from '@/lib/format';
import { AnimatedCurrency } from '@/components/motion/Reveal';

interface PublicContactInfo {
  storePhone: string;
  storeZalo: string;
  storeFacebook: string;
  openingHours: string;
}

interface Props {
  unitPrice: number;
  quantity: number;
  onChangeQuantity: (next: number) => void;
  inStock: boolean;
  storageGuide: string;
  summaryTextToCopy: string;
  onBeforeCopyValidate?: () => boolean;
}

/**
 * Compliant Showcase Contact Panel (Nghị định 85/2021/NĐ-CP):
 * Provides reference price calculation and direct external contact (Facebook / Zalo / Phone / In-store visit)
 * without any online cart or online order contract submission on the website.
 */
export function DirectContactActionPanel({
  unitPrice,
  quantity,
  onChangeQuantity,
  inStock,
  storageGuide,
  summaryTextToCopy,
  onBeforeCopyValidate,
}: Props) {
  const [contact, setContact] = useState<PublicContactInfo>({
    storePhone: '035 566 4768',
    storeZalo: 'https://zalo.me/0355664768',
    storeFacebook: 'https://www.facebook.com/profile.php?id=61596700867664',
    openingHours: '08:30 – 21:00',
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/settings/public')
      .then((r) => r.json())
      .then((data) => {
        if (data?.storePhone) {
          setContact({
            storePhone: data.storePhone,
            storeZalo:
              data.storeZalo || `https://zalo.me/${String(data.storePhone).replace(/\s+/g, '')}`,
            storeFacebook:
              data.storeFacebook || 'https://www.facebook.com/profile.php?id=61596700867664',
            openingHours: data.openingHours || '08:30 – 21:00',
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleCopySelection = async () => {
    if (onBeforeCopyValidate && !onBeforeCopyValidate()) {
      return;
    }
    try {
      await navigator.clipboard.writeText(summaryTextToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const telHref = `tel:${contact.storePhone.replace(/\s+/g, '')}`;

  return (
    <div
      style={{
        paddingTop: '18px',
        borderTop: '1px solid var(--color-border-strong)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Reference Quantity & Estimated Price Calculator */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <span
            style={{
              display: 'block',
              fontSize: '0.76rem',
              color: 'var(--color-ink-muted)',
              marginBottom: '4px',
            }}
          >
            Tính thử số lượng
          </span>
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
              onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
              style={{
                width: '40px',
                height: '38px',
                border: 'none',
                background: 'none',
                fontSize: '1.1rem',
              }}
            >
              −
            </button>
            <span
              key={quantity}
              className="animate-pop"
              style={{ minWidth: '36px', textAlign: 'center', fontWeight: 600 }}
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => onChangeQuantity(quantity + 1)}
              style={{
                width: '40px',
                height: '38px',
                border: 'none',
                background: 'none',
                fontSize: '1.1rem',
              }}
            >
              +
            </button>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span
            style={{
              display: 'block',
              fontSize: '0.76rem',
              color: 'var(--color-ink-muted)',
            }}
          >
            Giá tham khảo tại tiệm
          </span>
          <AnimatedCurrency
            value={unitPrice * quantity}
            formatter={formatVND}
            style={{ fontSize: '1.45rem', fontWeight: 700 }}
          />
        </div>
      </div>

      {!inStock ? (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '12px',
            backgroundColor: 'var(--color-cream-muted)',
            fontSize: '0.9rem',
            color: 'var(--color-ink-soft)',
            textAlign: 'center',
            fontWeight: 600,
          }}
        >
          Món bánh này hôm nay tại tiệm đã tạm hết
        </div>
      ) : (
        <>
          {/* Copy Customized Formula to Send via Facebook / Zalo */}
          <button
            type="button"
            onClick={handleCopySelection}
            className="btn btn-butter"
            style={{ width: '100%', paddingBlock: '13px', fontSize: '0.94rem' }}
          >
            {copied ? (
              <>
                <Check size={17} /> Đã chép thông tin bánh · Dán gửi qua Facebook hoặc Zalo nhé!
              </>
            ) : (
              <>
                <Copy size={16} /> Sao chép lựa chọn này để nhắn tiệm
              </>
            )}
          </button>

          {/* Direct External Contact Links (Facebook, Zalo & Phone Call) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
              gap: '10px',
            }}
          >
            <a
              href={contact.storeFacebook}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ paddingBlock: '12px', fontSize: '0.9rem' }}
            >
              <MessageCircle size={16} /> Nhắn Facebook
            </a>

            <a
              href={contact.storeZalo}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
              style={{ paddingBlock: '12px', fontSize: '0.9rem' }}
            >
              <MessageCircle size={16} /> Nhắn Zalo
            </a>

            <a
              href={telHref}
              className="btn btn-outline"
              style={{ paddingBlock: '12px', fontSize: '0.9rem' }}
            >
              <Phone size={15} /> {contact.storePhone}
            </a>
          </div>
        </>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: '8px',
          fontSize: '0.8rem',
          color: 'var(--color-ink-muted)',
          paddingTop: '4px',
        }}
      >
        <span>{storageGuide}</span>
        <Link
          href="/lien-he"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            color: 'var(--color-chocolate)',
            fontWeight: 600,
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
          }}
        >
          <MapPin size={13} /> Ghé tiệm &amp; Bản đồ
        </Link>
      </div>
    </div>
  );
}
