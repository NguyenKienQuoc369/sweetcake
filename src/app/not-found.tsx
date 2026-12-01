import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { DaisyIcon } from '@/components/brand/BrandMotifs';

export default function NotFoundPage() {
  return (
    <section
      className="sweet-section"
      style={{
        minHeight: 'calc(100vh - 220px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        className="sweet-container animate-fade-up"
        style={{
          maxWidth: '640px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '22px',
        }}
      >
        {/* Empty Patisserie Plate + Daisy Illustration */}
        <div
          style={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '4px',
          }}
        >
          <svg
            width="164"
            height="108"
            viewBox="0 0 164 108"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Soft plate shadow */}
            <ellipse cx="82" cy="84" rx="68" ry="14" fill="rgba(104, 70, 56, 0.1)" />
            {/* Ceramic Pastry Plate Outer Rim */}
            <ellipse
              cx="82"
              cy="74"
              rx="68"
              ry="20"
              fill="#FDFBF7"
              stroke="#171717"
              strokeWidth="1.6"
            />
            {/* Inner Plate Well */}
            <ellipse
              cx="82"
              cy="73"
              rx="46"
              ry="12"
              fill="#F6EFE3"
              stroke="rgba(23, 23, 23, 0.25)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            {/* Three tiny pastry crumbs left on the plate */}
            <circle cx="72" cy="72" r="2.2" fill="#E9B9C2" stroke="#171717" strokeWidth="1" />
            <circle cx="88" cy="75" r="1.8" fill="#F2D66D" stroke="#171717" strokeWidth="0.9" />
            <circle cx="81" cy="69" r="1.4" fill="#684638" />
          </svg>

          {/* Playful 404 Numeral floating above the plate with spinning Daisy in the zero */}
          <div
            className="font-display"
            style={{
              position: 'absolute',
              top: '-6px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: 'clamp(3.2rem, 8vw, 4.6rem)',
              fontWeight: 700,
              color: 'var(--color-ink)',
              lineHeight: 1,
            }}
          >
            <span>4</span>
            <span className="animate-daisy-rock" style={{ display: 'inline-flex' }}>
              <DaisyIcon size={50} />
            </span>
            <span>4</span>
          </div>
        </div>

        <h1 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
          Chiếc bánh này không có trên kệ&nbsp;rồi.
        </h1>

        <p
          style={{
            color: 'var(--color-ink-soft)',
            fontSize: '0.98rem',
            lineHeight: 1.65,
            maxWidth: '460px',
          }}
        >
          Trang bạn vừa mở không tồn tại hoặc đã được dời sang góc khác của tiệm. Mình quay lại
          quầy bánh xem những mẻ mới ra lò hôm nay&nbsp;nhé.
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '12px',
            paddingTop: '6px',
          }}
        >
          <Link href="/" className="btn btn-primary">
            Về trang chủ
          </Link>
          <Link href="/shop" className="btn btn-butter">
            Xem menu bánh <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
