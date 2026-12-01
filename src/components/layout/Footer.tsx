import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Clock, MessageCircle, ArrowUpRight } from 'lucide-react';
import { SweetLogo, DaisyIcon } from '@/components/brand/BrandMotifs';
import { getGoogleMapsUrl } from '@/lib/format';

export function Footer() {
  return (
    <footer
      style={{
        marginTop: 'auto',
        borderTop: '1px solid var(--color-border-strong)',
        backgroundColor: 'var(--color-cream-elevated)',
        paddingBlock: '56px 36px',
      }}
    >
      <div className="sweet-container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '36px',
            paddingBottom: '40px',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          {/* Brand Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <SweetLogo variant="horizontal" />
            <p
              className="font-display"
              style={{ fontSize: '1.15rem', color: 'var(--color-chocolate)' }}
            >
              A little sweetness, a little happiness.
            </p>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-ink-soft)', maxWidth: '340px' }}>
              Tiệm bánh ngọt nhỏ tại Hòa Hưng, làm mới mỗi ngày để bạn thưởng thức và gửi tặng&nbsp;nhau.
            </p>
          </div>

          {/* Menu Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h3 style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-chocolate)' }}>
              Thực đơn SWEET
            </h3>
            <Link href="/products/macaron-box-6" style={{ fontSize: '0.92rem' }}>
              Macaron Box — Hộp 6 cái (54.000₫)
            </Link>
            <Link href="/products/macaron-mini-150g" style={{ fontSize: '0.92rem' }}>
              Macaron Mini — Hộp 150g (90.000₫)
            </Link>
            <Link href="/products/bento-cake" style={{ fontSize: '0.92rem' }}>
              Bento Cake — Mẫu có sẵn &amp; Mẫu riêng (80.000₫)
            </Link>
            <Link href="/products/cannele" style={{ fontSize: '0.92rem' }}>
              Cannelé Nhỏ Xinh (15.000₫)
            </Link>
            <Link href="/products/banh-dua" style={{ fontSize: '0.92rem' }}>
              Bánh Dứa Thủ Công (12.000₫)
            </Link>
          </div>

          {/* Store & Direct Contact Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h3 style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-chocolate)' }}>
              Địa chỉ &amp; Liên hệ tiệm
            </h3>
            <a
              href={getGoogleMapsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                gap: '8px',
                fontSize: '0.9rem',
                color: 'var(--color-ink-soft)',
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
              }}
            >
              <MapPin size={17} style={{ flexShrink: 0, marginTop: '3px' }} />
              <span>
                58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng, Hồ Chí Minh 700000, Việt Nam{' '}
                <ArrowUpRight size={13} style={{ display: 'inline', verticalAlign: 'middle' }} />
              </span>
            </a>
            <div style={{ display: 'flex', gap: '8px', fontSize: '0.9rem', color: 'var(--color-ink-soft)' }}>
              <Clock size={17} style={{ flexShrink: 0, marginTop: '3px' }} />
              <span>08:30 – 21:00 mỗi&nbsp;ngày</span>
            </div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '0.9rem', color: 'var(--color-ink-soft)' }}>
              <Phone size={17} style={{ flexShrink: 0, marginTop: '3px' }} />
              <span>
                Gọi điện / Zalo:{' '}
                <a
                  href="tel:0355664768"
                  style={{ textDecoration: 'underline', textUnderlineOffset: '3px', fontWeight: 600 }}
                >
                  035 566 4768
                </a>{' '}
                ·{' '}
                <a
                  href="https://zalo.me/0355664768"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}
                >
                  Mở Zalo
                </a>
              </span>
            </div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '0.9rem', color: 'var(--color-ink-soft)' }}>
              <MessageCircle size={17} style={{ flexShrink: 0, marginTop: '3px' }} />
              <a
                href="https://www.facebook.com/profile.php?id=61596700867664"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}
              >
                Nhắn tin qua Facebook SWEET{' '}
                <ArrowUpRight size={13} style={{ display: 'inline', verticalAlign: 'middle' }} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Showcase Compliance Notice */}
        <div
          style={{
            paddingTop: '24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '0.82rem',
            color: 'var(--color-ink-muted)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <DaisyIcon size={15} />
              <span>© 2026 SWEET CAKE · 58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng, TP.HCM.</span>
            </div>
            <span style={{ fontSize: '0.76rem' }}>
              Website giới thiệu sản phẩm và bảng giá tham khảo tại cửa hàng — không thực hiện giao dịch hay đặt hàng trực tuyến trên&nbsp;website.
            </span>
          </div>
          <div style={{ display: 'flex', gap: '18px' }}>
            <Link href="/shop">Menu bánh</Link>
            <Link href="/lien-he">Địa chỉ &amp; Liên hệ</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
