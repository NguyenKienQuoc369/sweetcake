'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  MapPin,
  Store,
  Truck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  PhoneCall,
  ArrowLeft,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatVND, getGoogleMapsUrl } from '@/lib/format';
import { PAYMENT_POLICY_MESSAGE } from '@/data/catalog';
import { CustomizationSummary } from '@/components/cart/CustomizationSummary';
import { FulfillmentMethod, Order } from '@/types/sweet';
import type { PlaceSuggestion, RouteValidationResult } from '@/lib/osmRouting';

const OsmDeliveryMap = dynamic(
  () => import('@/components/checkout/OsmDeliveryMap'),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          width: '100%',
          height: '280px',
          borderRadius: '14px',
          backgroundColor: 'var(--color-cream-muted)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.86rem',
          color: 'var(--color-ink-muted)',
        }}
      >
        Đang tải bản đồ...
      </div>
    ),
  }
);

interface PublicSettings {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  maxDeliveryDistanceKm: number;
  enableStorePickup: boolean;
  openingHours: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, hydrated, subtotal, clearCart, saveLocalOrderBackup } = useCart();

  const [settings, setSettings] = useState<PublicSettings>({
    storeName: 'SWEET',
    storeAddress: '58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng, Hồ Chí Minh 700000, Việt Nam',
    storePhone: '0909 202 658',
    maxDeliveryDistanceKm: 20,
    enableStorePickup: true,
    openingHours: '08:30 – 21:00',
  });

  // Customer Details
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredDeliveryTime, setPreferredDeliveryTime] = useState('');
  const [orderNote, setOrderNote] = useState('');

  // Fulfillment & OpenStreetMap + OSRM Delivery Zone Validation
  const [fulfillmentMethod, setFulfillmentMethod] = useState<FulfillmentMethod>('DELIVERY');
  const [addressQuery, setAddressQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);

  const [validatingRoute, setValidatingRoute] = useState(false);
  const [routeResult, setRouteResult] = useState<RouteValidationResult | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  const [apartmentOrBuilding, setApartmentOrBuilding] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const skipNextAutocompleteRef = useRef<boolean>(false);

  useEffect(() => {
    fetch('/api/settings/public')
      .then((r) => r.json())
      .then((data: PublicSettings) => {
        if (data?.storeAddress) {
          setSettings(data);
        }
      })
      .catch(() => {});
  }, []);

  // Debounced OpenStreetMap Vietnam Autocomplete
  useEffect(() => {
    if (fulfillmentMethod !== 'DELIVERY') return;
    if (skipNextAutocompleteRef.current) {
      skipNextAutocompleteRef.current = false;
      return;
    }

    const q = addressQuery.trim();
    if (q.length < 3) {
      setSuggestions([]);
      setPlacesError(null);
      return;
    }

    const timer = window.setTimeout(async () => {
      setSearchingPlaces(true);
      setPlacesError(null);
      try {
        const res = await fetch('/api/delivery/autocomplete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ input: q }),
        });
        const data = (await res.json()) as {
          suggestions?: PlaceSuggestion[];
          error?: string;
        };
        if (!res.ok) {
          setSuggestions([]);
          setPlacesError(data.error || 'Không thể tải gợi ý địa chỉ lúc này.');
        } else {
          setSuggestions(data.suggestions || []);
          setShowDropdown(true);
        }
      } catch {
        setPlacesError('Lỗi kết nối khi tra cứu địa chỉ.');
      } finally {
        setSearchingPlaces(false);
      }
    }, 360);

    return () => window.clearTimeout(timer);
  }, [addressQuery, fulfillmentMethod]);

  const handleAddressInputChange = (val: string) => {
    setAddressQuery(val);
    // Revalidate when customer edits address
    if (routeResult || routeError) {
      setRouteResult(null);
      setRouteError(null);
    }
  };

  const handleSelectSuggestion = async (suggestion: PlaceSuggestion) => {
    skipNextAutocompleteRef.current = true;
    setAddressQuery(suggestion.fullText);
    setSuggestions([]);
    setShowDropdown(false);
    setValidatingRoute(true);
    setRouteResult(null);
    setRouteError(null);

    try {
      const res = await fetch('/api/delivery/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ placeId: suggestion.placeId }),
      });
      const data = (await res.json()) as {
        validation?: RouteValidationResult;
        error?: string;
      };
      if (!res.ok || !data.validation) {
        setRouteError(
          data.error || 'Không thể tính khoảng cách tới địa chỉ này.'
        );
      } else {
        setRouteResult(data.validation);
      }
    } catch {
      setRouteError('Không thể kết nối máy chủ kiểm tra khoảng cách.');
    } finally {
      setValidatingRoute(false);
    }
  };

  const handleMapClickPin = async (lat: number, lng: number) => {
    setSuggestions([]);
    setShowDropdown(false);
    setValidatingRoute(true);
    setRouteError(null);

    try {
      const res = await fetch('/api/delivery/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: lat, longitude: lng }),
      });
      const data = (await res.json()) as {
        validation?: RouteValidationResult;
        error?: string;
      };
      if (!res.ok || !data.validation) {
        setRouteError(data.error || 'Không tìm thấy đường giao bánh tới vị trí vừa ghim.');
      } else {
        skipNextAutocompleteRef.current = true;
        setAddressQuery(data.validation.formattedAddress);
        setRouteResult(data.validation);
      }
    } catch {
      setRouteError('Không thể xác thực vị trí vừa ghim trên bản đồ.');
    } finally {
      setValidatingRoute(false);
    }
  };

  const canSubmitOrder =
    items.length > 0 &&
    !submitting &&
    !validatingRoute &&
    (fulfillmentMethod === 'PICKUP' || Boolean(routeResult?.eligible));

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setSubmitError('Vui lòng điền đầy đủ Họ tên, Số điện thoại và Email của bạn.');
      return;
    }

    if (fulfillmentMethod === 'DELIVERY') {
      if (!routeResult) {
        setSubmitError(
          'Vui lòng nhập chọn địa chỉ gợi ý hoặc ghim vị trí trên bản đồ để kiểm tra khoảng cách giao hàng.'
        );
        return;
      }
      if (!routeResult.eligible) {
        setSubmitError(
          `Địa chỉ hiện tại cách tiệm ${routeResult.distanceKm} km (vượt quá giới hạn ${settings.maxDeliveryDistanceKm} km). Bạn vui lòng đổi địa chỉ hoặc chọn Nhận tại tiệm nhé.`
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            fullName,
            phone,
            email,
            preferredDeliveryTime,
            orderNote,
          },
          fulfillmentMethod,
          deliveryInput:
            fulfillmentMethod === 'DELIVERY' && routeResult
              ? {
                  placeId: routeResult.placeId,
                  apartmentOrBuilding,
                  deliveryInstructions,
                }
              : undefined,
          items,
        }),
      });

      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setSubmitError(data.error || 'Không thể gửi đơn bánh. Vui lòng kiểm tra lại thông tin.');
        setSubmitting(false);
        return;
      }

      saveLocalOrderBackup(data.order);
      clearCart();
      router.push(`/orders/${encodeURIComponent(data.order.id)}`);
    } catch {
      setSubmitError('Lỗi kết nối máy chủ khi tạo đơn hàng. Vui lòng thử lại nhé.');
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="sweet-container" style={{ paddingBlock: '64px' }}>
        Đang chuẩn bị trang đặt bánh...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="sweet-container" style={{ paddingBlock: '64px', textAlign: 'center' }}>
        <h1 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
          Giỏ hàng đang trống
        </h1>
        <p style={{ color: 'var(--color-ink-soft)', marginTop: '8px' }}>
          Chọn bánh vào giỏ trước khi điền thông tin nhận bánh nhé.
        </p>
        <Link href="/shop" className="btn btn-primary" style={{ marginTop: '18px' }}>
          Xem menu bánh
        </Link>
      </div>
    );
  }

  return (
    <div className="sweet-container" style={{ paddingBlock: '36px 88px' }}>
      <Link
        href="/cart"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '0.88rem',
          fontWeight: 600,
          color: 'var(--color-ink-soft)',
          marginBottom: '18px',
        }}
      >
        <ArrowLeft size={16} /> Quay lại giỏ hàng
      </Link>

      <div style={{ marginBottom: '28px' }}>
        <h1 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
          Thông tin nhận bánh
        </h1>
      </div>

      <form
        onSubmit={handleSubmitOrder}
        className="customizer-layout"
      >
        {/* LEFT COLUMN: Customer Info + OpenStreetMap & OSRM Delivery Zone Validation */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* 1. Customer Contact Info */}
          <section
            style={{
              backgroundColor: 'var(--color-cream-elevated)',
              borderRadius: '20px',
              border: '1px solid var(--color-border-strong)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <h2 className="font-display" style={{ fontSize: '1.35rem' }}>
              1. Thông tin liên hệ
            </h2>

            <div className="field-group">
              <label htmlFor="cust-name" className="field-label">
                Họ và tên người nhận *
              </label>
              <input
                id="cust-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nhập họ và tên của bạn..."
                className="field-input"
              />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '14px',
              }}
            >
              <div className="field-group">
                <label htmlFor="cust-phone" className="field-label">
                  Số điện thoại (Tiệm gọi xác nhận) *
                </label>
                <input
                  id="cust-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="VD: 0909 123 456"
                  className="field-input"
                />
              </div>

              <div className="field-group">
                <label htmlFor="cust-email" className="field-label">
                  Email nhận xác nhận đơn *
                </label>
                <input
                  id="cust-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@example.com"
                  className="field-input"
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="cust-time" className="field-label">
                Thời gian mong muốn nhận bánh (Tùy chọn)
              </label>
              <input
                id="cust-time"
                type="text"
                value={preferredDeliveryTime}
                onChange={(e) => setPreferredDeliveryTime(e.target.value)}
                placeholder="VD: Chiều mai khoảng 15:00 – 16:30"
                className="field-input"
              />
            </div>
          </section>

          {/* 2. Fulfillment Method & OpenStreetMap + OSRM Route Validation */}
          <section
            style={{
              backgroundColor: 'var(--color-cream-elevated)',
              borderRadius: '20px',
              border: '1px solid var(--color-border-strong)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
            }}
          >
            <h2 className="font-display" style={{ fontSize: '1.35rem' }}>
              2. Hình thức &amp; Địa chỉ nhận&nbsp;bánh
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: settings.enableStorePickup
                  ? 'repeat(auto-fit, minmax(210px, 1fr))'
                  : '1fr',
                gap: '10px',
              }}
            >
              <button
                type="button"
                onClick={() => setFulfillmentMethod('DELIVERY')}
                className="flavor-tile"
                style={{
                  padding: '14px',
                  borderRadius: '14px',
                  border:
                    fulfillmentMethod === 'DELIVERY'
                      ? '2px solid var(--color-ink)'
                      : '1.5px solid var(--color-border-strong)',
                  backgroundColor:
                    fulfillmentMethod === 'DELIVERY'
                      ? 'var(--color-butter-soft)'
                      : 'var(--color-cream)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  textAlign: 'left',
                }}
              >
                <Truck size={20} />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.92rem' }}>
                    Giao hàng tận nơi
                  </strong>
                  <span style={{ fontSize: '0.76rem', color: 'var(--color-ink-soft)' }}>
                    Tối đa {settings.maxDeliveryDistanceKm} km từ tiệm
                  </span>
                </div>
              </button>

              {settings.enableStorePickup && (
                <button
                  type="button"
                  onClick={() => setFulfillmentMethod('PICKUP')}
                  className="flavor-tile"
                  style={{
                    padding: '14px',
                    borderRadius: '14px',
                    border:
                      fulfillmentMethod === 'PICKUP'
                        ? '2px solid var(--color-ink)'
                        : '1.5px solid var(--color-border-strong)',
                    backgroundColor:
                      fulfillmentMethod === 'PICKUP'
                        ? 'var(--color-mint-soft)'
                        : 'var(--color-cream)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    textAlign: 'left',
                  }}
                >
                  <Store size={20} />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.92rem' }}>
                      Nhận tại tiệm SWEET
                    </strong>
                    <span style={{ fontSize: '0.76rem', color: 'var(--color-ink-soft)' }}>
                      58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng
                    </span>
                  </div>
                </button>
              )}
            </div>

            {fulfillmentMethod === 'DELIVERY' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--color-ink-soft)',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--color-cream)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <strong>Điểm xuất phát tiệm:</strong>{' '}
                  <a
                    href={getGoogleMapsUrl(settings.storeAddress)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textDecoration: 'underline', textUnderlineOffset: '3px', color: 'var(--color-ink)' }}
                  >
                    {settings.storeAddress}
                  </a>{' '}
                  · Giới hạn giao bánh: <strong>{settings.maxDeliveryDistanceKm} km</strong>.
                </div>

                {/* Live Interactive OpenStreetMap + OSRM Route Polyline */}
                <OsmDeliveryMap
                  storeAddress={settings.storeAddress}
                  maxDeliveryDistanceKm={settings.maxDeliveryDistanceKm}
                  routeResult={routeResult}
                  interactivePin={true}
                  onMapClick={handleMapClickPin}
                />

                {/* OpenStreetMap Address Autocomplete Input */}
                <div className="field-group" style={{ position: 'relative' }}>
                  <label htmlFor="osm-address" className="field-label">
                    Tìm địa chỉ nhận bánh (hoặc chạm ghim trên bản đồ) *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <MapPin
                      size={17}
                      style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'var(--color-chocolate)',
                      }}
                    />
                    <input
                      id="osm-address"
                      type="text"
                      autoComplete="off"
                      value={addressQuery}
                      onChange={(e) => handleAddressInputChange(e.target.value)}
                      onFocus={() => {
                        if (suggestions.length > 0) setShowDropdown(true);
                      }}
                      placeholder="Nhập số nhà, tên đường, quận (VD: 120 Nguyễn Đình Chiểu, Quận 3)..."
                      className="field-input"
                      style={{ paddingLeft: '38px' }}
                    />
                    {(searchingPlaces || validatingRoute) && (
                      <Loader2
                        size={17}
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                        }}
                      />
                    )}
                  </div>

                  {showDropdown && suggestions.length > 0 && (
                    <ul
                      role="listbox"
                      className="animate-fade-up"
                      style={{
                        listStyle: 'none',
                        marginTop: '4px',
                        borderRadius: '12px',
                        backgroundColor: '#FFFFFF',
                        border: '1.5px solid var(--color-ink)',
                        boxShadow: 'var(--shadow-md)',
                        maxHeight: '260px',
                        overflowY: 'auto',
                        zIndex: 30,
                      }}
                    >
                      {suggestions.map((sug) => (
                        <li key={sug.placeId}>
                          <button
                            type="button"
                            onClick={() => handleSelectSuggestion(sug)}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              padding: '11px 14px',
                              border: 'none',
                              borderBottom: '1px solid var(--color-border)',
                              backgroundColor: 'transparent',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '2px',
                            }}
                          >
                            <strong style={{ fontSize: '0.9rem' }}>{sug.mainText}</strong>
                            {sug.secondaryText && (
                              <span style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                                {sug.secondaryText}
                              </span>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {placesError && (
                  <div
                    role="alert"
                    style={{
                      padding: '12px 14px',
                      borderRadius: '12px',
                      backgroundColor: 'var(--color-warning-bg)',
                      border: '1px solid var(--color-warning)',
                      color: 'var(--color-warning)',
                      fontSize: '0.84rem',
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'flex-start',
                    }}
                  >
                    <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{placesError}</span>
                  </div>
                )}

                {routeError && (
                  <div
                    role="alert"
                    style={{
                      padding: '12px 14px',
                      borderRadius: '12px',
                      backgroundColor: 'var(--color-error-bg)',
                      border: '1px solid var(--color-error)',
                      color: 'var(--color-error)',
                      fontSize: '0.85rem',
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'flex-start',
                    }}
                  >
                    <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{routeError}</span>
                  </div>
                )}

                {routeResult && (
                  <div
                    className="animate-fade-up"
                    style={{
                      padding: '14px 16px',
                      borderRadius: '14px',
                      backgroundColor: routeResult.eligible
                        ? 'var(--color-success-bg)'
                        : 'var(--color-error-bg)',
                      border: `1.5px solid ${
                        routeResult.eligible ? 'var(--color-success)' : 'var(--color-error)'
                      }`,
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'flex-start',
                    }}
                  >
                    {routeResult.eligible ? (
                      <CheckCircle2
                        size={20}
                        color="var(--color-success)"
                        style={{ flexShrink: 0, marginTop: '2px' }}
                      />
                    ) : (
                      <AlertCircle
                        size={20}
                        color="var(--color-error)"
                        style={{ flexShrink: 0, marginTop: '2px' }}
                      />
                    )}
                    <div style={{ fontSize: '0.86rem', lineHeight: 1.45 }}>
                      <strong
                        style={{
                          color: routeResult.eligible
                            ? 'var(--color-success)'
                            : 'var(--color-error)',
                          display: 'block',
                        }}
                      >
                        {routeResult.eligible
                          ? `Giao được tận nơi · Cách tiệm ${routeResult.distanceKm} km`
                          : `Ngoài vùng giao bánh · Cách tiệm ${routeResult.distanceKm} km (tối đa ${routeResult.maxAllowedKm} km)`}
                      </strong>
                      <div style={{ color: 'var(--color-ink-soft)', marginTop: '3px', fontSize: '0.82rem' }}>
                        {routeResult.formattedAddress}
                      </div>
                    </div>
                  </div>
                )}

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '12px',
                  }}
                >
                  <div className="field-group">
                    <label htmlFor="apt-building" className="field-label">
                      Số căn hộ / Tầng / Tòa nhà (Tùy chọn)
                    </label>
                    <input
                      id="apt-building"
                      type="text"
                      value={apartmentOrBuilding}
                      onChange={(e) => setApartmentOrBuilding(e.target.value)}
                      placeholder="VD: Block B, Tầng 12, Căn 12.04"
                      className="field-input"
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="deliv-note" className="field-label">
                      Hướng dẫn giao bánh (Tùy chọn)
                    </label>
                    <input
                      id="deliv-note"
                      type="text"
                      value={deliveryInstructions}
                      onChange={(e) => setDeliveryInstructions(e.target.value)}
                      placeholder="VD: Gọi khi tới sảnh lễ tân..."
                      className="field-input"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div
                  style={{
                    padding: '16px',
                    borderRadius: '14px',
                    backgroundColor: 'var(--color-mint-soft)',
                    border: '1px solid var(--color-ink)',
                    fontSize: '0.9rem',
                    lineHeight: 1.55,
                  }}
                >
                  <strong>Địa điểm nhận bánh tại tiệm SWEET:</strong>
                  <div>
                    <a
                      href={getGoogleMapsUrl(settings.storeAddress)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        textDecoration: 'underline',
                        textUnderlineOffset: '3px',
                        fontWeight: 600,
                      }}
                    >
                      {settings.storeAddress} (Xem trên Google Maps ↗)
                    </a>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-ink-soft)', marginTop: '4px' }}>
                    Giờ mở cửa: {settings.openingHours} · Tiệm sẽ gọi điện hẹn giờ lấy bánh thuận tiện
                    nhất cho bạn.
                  </div>
                </div>
                <OsmDeliveryMap
                  storeAddress={settings.storeAddress}
                  maxDeliveryDistanceKm={settings.maxDeliveryDistanceKm}
                  routeResult={null}
                  interactivePin={false}
                />
              </div>
            )}

            <div className="field-group">
              <label htmlFor="order-note" className="field-label">
                Ghi chú thêm cho đơn hàng (Tùy chọn)
              </label>
              <textarea
                id="order-note"
                rows={2}
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="VD: Cho mình xin thêm 1 thiệp chúc mừng nhỏ..."
                className="field-textarea"
              />
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Order Summary & Offline Payment Policy */}
        <div
          className="customizer-sticky-col"
          style={{
            backgroundColor: 'var(--color-cream-elevated)',
            borderRadius: '22px',
            border: '1.5px solid var(--color-ink)',
            padding: 'clamp(18px, 3.5vw, 26px)',
            gap: '18px',
          }}
        >
          <h2 className="font-display" style={{ fontSize: '1.45rem' }}>
            Đơn bánh của bạn
          </h2>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              maxHeight: '340px',
              overflowY: 'auto',
              paddingRight: '4px',
            }}
          >
            {items.map((item) => (
              <div
                key={item.cartItemId}
                style={{
                  display: 'flex',
                  gap: '12px',
                  paddingBottom: '12px',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <img
                  src={item.thumbnail}
                  alt={item.productName}
                  style={{
                    width: '58px',
                    height: '58px',
                    borderRadius: '10px',
                    objectFit: 'cover',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong style={{ fontSize: '0.9rem' }}>
                      {item.productName} × {item.quantity}
                    </strong>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                      {formatVND(item.subtotal)}
                    </span>
                  </div>
                  <CustomizationSummary customization={item.customization} compact />
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              paddingTop: '8px',
            }}
          >
            <span style={{ fontWeight: 700 }}>Tổng giá trị bánh</span>
            <span className="font-display" style={{ fontSize: '1.8rem', fontWeight: 700 }}>
              {formatVND(subtotal)}
            </span>
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: '14px',
              backgroundColor: 'var(--color-pink-soft)',
              border: '1.5px solid var(--color-ink)',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start',
            }}
          >
            <PhoneCall size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
            <p style={{ fontSize: '0.88rem', fontWeight: 600, lineHeight: 1.5 }}>
              {PAYMENT_POLICY_MESSAGE}
            </p>
          </div>

          {submitError && (
            <div
              role="alert"
              style={{
                padding: '12px 14px',
                borderRadius: '12px',
                backgroundColor: 'var(--color-error-bg)',
                border: '1px solid var(--color-error)',
                color: 'var(--color-error)',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={!canSubmitOrder}
            className="btn btn-primary"
            style={{ width: '100%', paddingBlock: '16px', fontSize: '1rem' }}
          >
            {submitting
              ? 'Đang gửi đơn bánh đến bếp SWEET...'
              : fulfillmentMethod === 'DELIVERY' && !routeResult?.eligible
              ? 'Chọn địa chỉ hợp lệ để đặt bánh'
              : 'Xác nhận đặt bánh (Thanh toán khi nhận)'}
          </button>
        </div>
      </form>
    </div>
  );
}
