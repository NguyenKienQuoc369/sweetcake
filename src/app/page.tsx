import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { getRepository } from '@/lib/db/repository';
import { BENTO_DESIGNS } from '@/data/catalog';
import { ProductCard } from '@/components/shop/ProductCard';
import {
  DaisyIcon,
  DaisyDivider,
  BentoHeartDoodle,
  BestSellerSeal,
} from '@/components/brand/BrandMotifs';
import { Reveal } from '@/components/motion/Reveal';
import { getGoogleMapsUrl } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const repo = getRepository();
  const products = await repo.getProducts();
  const bentoHighlights = BENTO_DESIGNS.slice(0, 6);

  return (
    <div>
      {/* 1. EDITORIAL ASYMMETRIC HERO */}
      <section className="sweet-section" style={{ paddingTop: '48px' }}>
        <div className="sweet-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
              gap: 'clamp(28px, 5vw, 48px)',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <Reveal delayMs={0} yOffset={14}>
                <span
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    color: 'var(--color-chocolate)',
                  }}
                >
                  SWEET · SINCE 2026
                </span>
              </Reveal>

              <Reveal delayMs={90} yOffset={20}>
                <h1
                  className="font-display"
                  style={{
                    fontSize: 'var(--text-display)',
                    color: 'var(--color-ink)',
                    lineHeight: 1.1,
                  }}
                >
                  A little sweetness,
                  <br />
                  <span style={{ fontStyle: 'italic', color: 'var(--color-chocolate)' }}>
                    a little happiness.
                  </span>
                </h1>
              </Reveal>

              <Reveal delayMs={180} yOffset={18}>
                <p
                  style={{
                    fontSize: '1.04rem',
                    color: 'var(--color-ink-soft)',
                    maxWidth: '480px',
                    lineHeight: 1.65,
                  }}
                >
                  Một góc bánh ngọt nhỏ cho những buổi trà chiều hay dịp muốn gửi tặng&nbsp;nhau.
                  Macaron ít ngọt, Cannelé vỏ giòn và những chiếc Bento nhỏ xinh ra lò mới mỗi&nbsp;ngày.
                </p>
              </Reveal>

              <Reveal delayMs={260} yOffset={16}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', paddingTop: '6px' }}>
                  <Link href="/shop" className="btn btn-primary">
                    Xem menu bánh <ArrowUpRight size={17} />
                  </Link>
                  <Link href="/products/macaron-box-6" className="btn btn-butter">
                    Chọn hộp Macaron
                  </Link>
                </div>
              </Reveal>

              <Reveal delayMs={340} yOffset={12}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    paddingTop: '14px',
                    borderTop: '1px solid var(--color-border)',
                    fontSize: '0.86rem',
                    color: 'var(--color-ink-muted)',
                  }}
                >
                  <div className="animate-float-gentle" style={{ flexShrink: 0 }}>
                    <BentoHeartDoodle size={22} />
                  </div>
                  <span>
                    <a
                      href={getGoogleMapsUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-map-link"
                    >
                      58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa&nbsp;Hưng
                    </a>
                  </span>
                </div>
              </Reveal>
            </div>

            {/* Asymmetric Magazine Collage */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1.12fr 0.88fr',
                gap: 'clamp(12px, 2.5vw, 20px)',
                alignItems: 'start',
              }}
            >
              <Reveal delayMs={140} yOffset={28} scale={0.97}>
                <Link
                  href="/products/macaron-box-6"
                  style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
                >
                  <div
                    className="editorial-frame"
                    style={{ aspectRatio: '4 / 5', position: 'relative' }}
                  >
                    <img
                      src="/images/products/macaron-box-6.webp"
                      alt="Macaron hộp 6 cái"
                      decoding="async"
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        zIndex: 2,
                        display: 'inline-flex',
                      }}
                    >
                      <BestSellerSeal size={62} />
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '8px',
                      fontSize: '0.84rem',
                      color: 'var(--color-ink-soft)',
                    }}
                  >
                    <span>Macaron hộp 6&nbsp;cái</span>
                    <strong style={{ whiteSpace: 'nowrap' }}>54.000₫</strong>
                  </div>
                </Link>
              </Reveal>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'clamp(12px, 2.5vw, 20px)',
                  marginTop: 'clamp(14px, 3vw, 32px)',
                }}
              >
                <Reveal delayMs={240} yOffset={26} scale={0.97}>
                  <Link
                    href="/products/bento-cake"
                    style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
                  >
                    <div className="editorial-frame" style={{ aspectRatio: '1 / 1' }}>
                      <img src="/images/bento/bento-12.webp" alt="Bento Cake SWEET" decoding="async" />
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '8px',
                        fontSize: '0.84rem',
                        color: 'var(--color-ink-soft)',
                      }}
                    >
                      <span>Bento Cake</span>
                      <strong style={{ whiteSpace: 'nowrap' }}>80.000₫</strong>
                    </div>
                  </Link>
                </Reveal>

                <Reveal delayMs={340} yOffset={26} scale={0.97}>
                  <Link
                    href="/products/cannele"
                    style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
                  >
                    <div className="editorial-frame" style={{ aspectRatio: '4 / 3' }}>
                      <img src="/images/products/cannele.webp" alt="Cannelé SWEET" decoding="async" />
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '8px',
                        fontSize: '0.84rem',
                        color: 'var(--color-ink-soft)',
                      }}
                    >
                      <span>Cannelé</span>
                      <strong style={{ whiteSpace: 'nowrap' }}>15.000₫</strong>
                    </div>
                  </Link>
                </Reveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MENU PRODUCTS */}
      <section className="sweet-section">
        <div className="sweet-container">
          <Reveal>
            <DaisyDivider />
          </Reveal>

          <Reveal delayMs={80}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                flexWrap: 'wrap',
                gap: '16px',
                marginBlock: '20px 32px',
              }}
            >
              <div>
                <h2 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
                  Bánh mỗi&nbsp;ngày
                </h2>
                <p style={{ color: 'var(--color-ink-soft)', marginTop: '6px' }}>
                  Nướng mới từng mẻ nhỏ trong&nbsp;ngày.
                </p>
              </div>
              <Link href="/shop" className="editorial-link" style={{ fontSize: '0.92rem' }}>
                Tất cả bánh <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>

          <div className="product-grid">
            {products.map((product, idx) => (
              <Reveal key={product.id} delayMs={idx * 75} yOffset={24}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SIGNATURE NOTES (Warm bakery voice, zero UI manual jargon) */}
      <section
        className="sweet-section"
        style={{
          backgroundColor: 'var(--color-cream-elevated)',
          borderBlock: '1px solid var(--color-border)',
        }}
      >
        <div className="sweet-container">
          <Reveal>
            <div style={{ marginBottom: '36px' }}>
              <h2 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
                Tự chọn hộp bánh đúng&nbsp;ý
              </h2>
              <p style={{ color: 'var(--color-ink-soft)', marginTop: '8px', maxWidth: '520px' }}>
                Mỗi hộp bánh đều có thể chọn vị và ghi lời nhắn riêng trước khi tụi mình đóng&nbsp;gói.
              </p>
            </div>
          </Reveal>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
              gap: '24px',
            }}
          >
            <Reveal delayMs={60}>
              <div
                className="step-feature-card"
                style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-chocolate)' }}>
                  01
                </span>
                <h3 className="font-display" style={{ fontSize: '1.35rem' }}>
                  Macaron hộp 6&nbsp;cái
                </h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--color-ink-soft)', lineHeight: 1.6 }}>
                  Sáu vị từ chua dịu trái cây đến béo nhẹ phô mai, trà xanh. Bạn tự xếp những vị
                  mình thích nhất vào cùng một&nbsp;hộp.
                </p>
                <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
                  <Link href="/products/macaron-box-6" className="editorial-link" style={{ fontSize: '0.88rem' }}>
                    Chọn vị hộp 6 cái <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={150}>
              <div
                className="step-feature-card"
                style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-chocolate)' }}>
                  02
                </span>
                <h3 className="font-display" style={{ fontSize: '1.35rem' }}>
                  Macaron Mini&nbsp;150g
                </h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--color-ink-soft)', lineHeight: 1.6 }}>
                  Những viên macaron nhỏ vừa một lần cắn, giòn tan vui miệng, đóng hộp 150g để nhâm
                  nhi cùng trà hoặc chia nhau ăn&nbsp;vặt.
                </p>
                <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
                  <Link href="/products/macaron-mini-150g" className="editorial-link" style={{ fontSize: '0.88rem' }}>
                    Xem hộp Mini 150g <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={240}>
              <div
                className="step-feature-card"
                style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-chocolate)' }}>
                  03
                </span>
                <h3 className="font-display" style={{ fontSize: '1.35rem' }}>
                  Bento Cake nhỏ&nbsp;xinh
                </h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--color-ink-soft)', lineHeight: 1.6 }}>
                  Ổ bánh kem nhỏ vừa đủ cho một hai người, chọn nhanh từ các mẫu có sẵn hoặc nhắn
                  mẫu riêng bạn thích cho&nbsp;tiệm.
                </p>
                <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
                  <Link href="/products/bento-cake" className="editorial-link" style={{ fontSize: '0.88rem' }}>
                    Xem mẫu Bento <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. CLEAN BENTO GALLERY */}
      <section className="sweet-section">
        <div className="sweet-container">
          <Reveal>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                flexWrap: 'wrap',
                gap: '16px',
                marginBottom: '28px',
              }}
            >
              <div>
                <h2 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
                  Góc bánh&nbsp;Bento
                </h2>
                <p style={{ color: 'var(--color-ink-soft)', marginTop: '6px' }}>
                  Một vài mẫu bánh tụi mình vừa làm gần&nbsp;đây.
                </p>
              </div>
              <Link href="/products/bento-cake" className="btn btn-outline">
                Xem cả 15 mẫu
              </Link>
            </div>
          </Reveal>

          <div className="bento-home-grid">
            {bentoHighlights.map((bento, idx) => (
              <Reveal key={bento.id} delayMs={idx * 65} yOffset={22}>
                <Link
                  href="/products/bento-cake"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div
                    className="editorial-frame"
                    style={{
                      aspectRatio: '4 / 5',
                      borderRadius: '14px',
                    }}
                  >
                    <img src={bento.image} alt={`Bento Cake ${bento.code}`} loading="lazy" />
                  </div>
                  <span
                    style={{
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: 'var(--color-ink-soft)',
                    }}
                  >
                    {bento.code}
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. STORE VISIT & DIRECT CONTACT BANNER */}
      <section className="sweet-section" style={{ paddingBottom: '88px' }}>
        <div className="sweet-container">
          <Reveal yOffset={24} scale={0.985}>
            <div
              style={{
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-pink-soft)',
                border: '1px solid var(--color-border-strong)',
                padding: 'clamp(28px, 5vw, 48px)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                gap: '32px',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="animate-float-gentle" style={{ width: 'fit-content' }}>
                  <DaisyIcon size={26} />
                </div>
                <h2 className="font-display" style={{ fontSize: 'var(--text-h2)' }}>
                  Ghé tiệm chọn bánh hoặc nhắn tụi&nbsp;mình.
                </h2>
                <p style={{ fontSize: '0.96rem', color: 'var(--color-ink-soft)', lineHeight: 1.6 }}>
                  Bạn có thể phối thử vị bánh ngay trên web để xem giá tham khảo, rồi ghé góc nhỏ Hòa
                  Hưng hoặc nhắn Facebook, Zalo, gọi <strong>035&nbsp;566&nbsp;4768</strong> để tụi mình chuẩn bị
                  sẵn mẻ bánh mới&nbsp;nhé.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', paddingTop: '6px' }}>
                  <Link href="/lien-he" className="btn btn-primary">
                    Địa chỉ &amp; Liên hệ tiệm <ArrowUpRight size={17} />
                  </Link>
                  <Link href="/shop" className="btn btn-butter">
                    Xem menu bánh
                  </Link>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '14px',
                }}
              >
                <div className="editorial-frame" style={{ aspectRatio: '1 / 1', borderRadius: '14px' }}>
                  <img src="/images/products/macaron-mini-blue.webp" alt="Macaron Mini SWEET" loading="lazy" decoding="async" />
                </div>
                <div className="editorial-frame" style={{ aspectRatio: '1 / 1', borderRadius: '14px' }}>
                  <img src="/images/products/banh-dua.webp" alt="Bánh dứa SWEET" loading="lazy" decoding="async" />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
