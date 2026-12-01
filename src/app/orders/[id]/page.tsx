'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PhoneCall, MapPin, Store, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { Order } from '@/types/sweet';
import { useCart } from '@/context/CartContext';
import { formatDateTimeVN, formatVND, getGoogleMapsUrl } from '@/lib/format';
import { PAYMENT_POLICY_MESSAGE } from '@/data/catalog';
import { CustomizationSummary } from '@/components/cart/CustomizationSummary';
import { DaisyIcon, BentoHeartDoodle } from '@/components/brand/BrandMotifs';

const STATUS_DISPLAY: Record<
  Order['status'],
  { label: string; subtitle: string; bg: string }
> = {
  PROCESSING: {
    label: 'PROCESSING · Đang chờ tiệm gọi xác nhận',
    subtitle: 'SWEET đã nhận đơn và sẽ sớm gọi điện cho bạn để chốt chi tiết đơn bánh.',
    bg: 'var(--color-butter)',
  },
  CONFIRMED: {
    label: 'CONFIRMED · Tiệm đã xác nhận đơn hàng',
    subtitle:
      'Đơn hàng đã được tiệm xác nhận thực hiện. Bạn thanh toán trực tiếp khi nhận bánh nhé!',
    bg: 'var(--color-mint)',
  },
  COMPLETED: {
    label: 'COMPLETED · Đã trao bánh thành công',
    subtitle: 'Cảm ơn bạn đã thưởng thức bánh ngọt nhà SWEET!',
    bg: 'var(--color-mint-soft)',
  },
  CANCELLED: {
    label: 'CANCELLED · Đơn hàng đã hủy',
    subtitle: 'Đơn bánh này đã được hủy theo trao đổi cùng tiệm.',
    bg: 'var(--color-error-bg)',
  },
};

export default function OrderConfirmationPage() {
  const params = useParams<{ id: string }>();
  const orderId = decodeURIComponent(params.id || '');
  const { getLocalOrderBackup } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadOrder() {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const data = (await res.json()) as { order: Order };
          if (active) {
            setOrder(data.order);
            setLoading(false);
            return;
          }
        }
      } catch {
        // Fallback to local order backup if serverless instance cycled
      }
      if (active) {
        const backup = getLocalOrderBackup(orderId);
        setOrder(backup);
        setLoading(false);
      }
    }
    loadOrder();
    return () => {
      active = false;
    };
  }, [orderId, getLocalOrderBackup]);

  if (loading) {
    return (
      <div className="sweet-container" style={{ paddingBlock: '72px', textAlign: 'center' }}>
        Đang mở thông tin đơn bánh #{orderId}...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="sweet-container" style={{ paddingBlock: '72px', textAlign: 'center' }}>
        <h1 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
          Không tìm thấy đơn hàng #{orderId}
        </h1>
        <p style={{ color: 'var(--color-ink-soft)', marginTop: '8px' }}>
          Vui lòng kiểm tra lại mã đơn bánh của bạn hoặc liên hệ trực tiếp tiệm SWEET nhé!
        </p>
        <Link href="/orders" className="btn btn-outline" style={{ marginTop: '18px' }}>
          Tra cứu mã đơn khác
        </Link>
      </div>
    );
  }

  const statusInfo = STATUS_DISPLAY[order.status];

  return (
    <div className="sweet-container" style={{ paddingBlock: '48px 92px', maxWidth: '880px' }}>
      {/* Sweet Brand Moment Header Card */}
      <div
        className="animate-fade-up"
        style={{
          borderRadius: '26px',
          backgroundColor: 'var(--color-cream-elevated)',
          border: '1.5px solid var(--color-ink)',
          padding: 'clamp(24px, 4vw, 40px)',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <DaisyIcon size={22} />
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-chocolate)' }}>
              SWEET · Xác nhận đơn hàng
            </span>
          </div>
          <BentoHeartDoodle size={24} />
        </div>

        <div>
          <h1 className="font-display" style={{ fontSize: 'var(--text-h2)' }}>
            Cảm ơn {order.customer.fullName}, SWEET đã nhận đơn bánh của&nbsp;bạn!
          </h1>
          <p style={{ color: 'var(--color-ink-soft)', marginTop: '8px', fontSize: '0.96rem' }}>
            Thông tin đơn hàng đã được gửi tới email <strong>{order.customer.email}</strong>. Tiệm
            sẽ liên hệ qua số điện thoại <strong>{order.customer.phone}</strong> để xác nhận đơn
            cùng&nbsp;bạn.
          </p>
        </div>

        {/* Order Number & Status Banner */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px',
            padding: '18px',
            borderRadius: '18px',
            backgroundColor: 'var(--color-cream)',
            border: '1px solid var(--color-border-strong)',
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-ink-muted)' }}>
              Mã đơn hàng
            </div>
            <div className="font-display" style={{ fontSize: '1.45rem', fontWeight: 700, marginTop: '2px' }}>
              #{order.id}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)', marginTop: '2px' }}>
              Đặt lúc: {formatDateTimeVN(order.createdAt)}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-ink-muted)' }}>
              Trạng thái đơn hàng
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                marginTop: '6px',
                padding: '5px 12px',
                borderRadius: '999px',
                backgroundColor: statusInfo.bg,
                border: '1px solid var(--color-ink)',
                fontSize: '0.8rem',
                fontWeight: 800,
              }}
            >
              {order.status === 'CONFIRMED' ? <CheckCircle2 size={14} /> : <Clock size={14} />}
              {statusInfo.label}
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--color-ink-soft)', marginTop: '6px' }}>
              {statusInfo.subtitle}
            </p>
          </div>
        </div>

        {/* REQUIRED EXACT PAYMENT POLICY MESSAGE */}
        <div
          style={{
            padding: '16px 18px',
            borderRadius: '16px',
            backgroundColor: 'var(--color-pink-soft)',
            border: '1.5px solid var(--color-ink)',
            display: 'flex',
            gap: '12px',
            alignItems: 'center',
          }}
        >
          <PhoneCall size={22} style={{ flexShrink: 0 }} />
          <p style={{ fontSize: '0.94rem', fontWeight: 700, lineHeight: 1.5 }}>
            {PAYMENT_POLICY_MESSAGE}
          </p>
        </div>

        {/* Delivery / Pickup Information */}
        <div
          style={{
            padding: '18px',
            borderRadius: '16px',
            backgroundColor: 'var(--color-cream)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            fontSize: '0.9rem',
          }}
        >
          {order.fulfillmentMethod === 'DELIVERY' && order.deliveryDetails ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                <MapPin size={17} /> Giao hàng tận nơi ({order.deliveryDetails.distanceKm} km từ tiệm)
              </div>
              <div>{order.deliveryDetails.formattedAddress}</div>
              {order.deliveryDetails.apartmentOrBuilding && (
                <div style={{ color: 'var(--color-ink-soft)' }}>
                  Căn hộ / Tòa nhà: {order.deliveryDetails.apartmentOrBuilding}
                </div>
              )}
              {order.deliveryDetails.deliveryInstructions && (
                <div style={{ color: 'var(--color-ink-soft)' }}>
                  Hướng dẫn giao: {order.deliveryDetails.deliveryInstructions}
                </div>
              )}
            </>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                <Store size={17} /> Nhận bánh trực tiếp tại tiệm SWEET
              </div>
              <div>
                <a
                  href={getGoogleMapsUrl(order.pickupStoreAddress)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}
                >
                  {order.pickupStoreAddress} (Mở Google Maps ↗)
                </a>
              </div>
            </>
          )}
          {order.customer.preferredDeliveryTime && (
            <div style={{ color: 'var(--color-chocolate)', fontWeight: 600 }}>
              Thời gian mong muốn: {order.customer.preferredDeliveryTime}
            </div>
          )}
        </div>

        {/* Ordered Items Summary */}
        <div>
          <h2 className="font-display" style={{ fontSize: '1.35rem', marginBottom: '14px' }}>
            Chi tiết các món bánh đã đặt
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {order.items.map((item) => (
              <div
                key={item.cartItemId}
                style={{
                  display: 'flex',
                  gap: '14px',
                  padding: '14px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--color-cream)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <img
                  src={item.thumbnail}
                  alt={item.productName}
                  style={{
                    width: '68px',
                    height: '68px',
                    borderRadius: '10px',
                    objectFit: 'cover',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong>
                      {item.productName} × {item.quantity}
                    </strong>
                    <strong>{formatVND(item.subtotal)}</strong>
                  </div>
                  <CustomizationSummary customization={item.customization} />
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: '18px',
              paddingTop: '16px',
              borderTop: '1.5px solid var(--color-ink)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
            }}
          >
            <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>
              Tổng thanh toán khi nhận bánh
            </span>
            <span className="font-display" style={{ fontSize: '1.85rem', fontWeight: 700 }}>
              {formatVND(order.totalAmount)}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', paddingTop: '6px' }}>
          <Link href="/shop" className="btn btn-primary">
            Tiếp tục dạo Tiệm bánh <ArrowRight size={16} />
          </Link>
          <Link href="/" className="btn btn-outline">
            Về Trang chủ SWEET
          </Link>
        </div>
      </div>
    </div>
  );
}
