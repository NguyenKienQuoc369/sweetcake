'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowUpRight,
} from 'lucide-react';
import { getGoogleMapsUrl } from '@/lib/format';
import { Reveal } from '@/components/motion/Reveal';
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
  storeZalo: string;
  storeFacebook: string;
  maxDeliveryDistanceKm: number;
  openingHours: string;
}

export default function ContactStorePage() {
  const [settings, setSettings] = useState<PublicSettings>({
    storeName: 'SWEET',
    storeAddress: '58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng, Hồ Chí Minh 700000, Việt Nam',
    storePhone: '035 566 4768',
    storeZalo: 'https://zalo.me/0355664768',
    storeFacebook: 'https://www.facebook.com/profile.php?id=61596700867664',
    maxDeliveryDistanceKm: 20,
    openingHours: '08:30 – 21:00',
  });

  const [addressQuery, setAddressQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [validatingRoute, setValidatingRoute] = useState(false);
  const [routeResult, setRouteResult] = useState<RouteValidationResult | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  const skipNextAutocompleteRef = useRef(false);

  useEffect(() => {
    fetch('/api/settings/public')
      .then((r) => r.json())
      .then((data) => {
        if (data?.storeAddress) {
          setSettings({
            storeName: data.storeName || 'SWEET',
            storeAddress: data.storeAddress,
            storePhone: data.storePhone || '035 566 4768',
            storeZalo:
              data.storeZalo ||
              `https://zalo.me/${String(data.storePhone || '0355664768').replace(/\s+/g, '')}`,
            storeFacebook:
              data.storeFacebook || 'https://www.facebook.com/profile.php?id=61596700867664',
            maxDeliveryDistanceKm: data.maxDeliveryDistanceKm || 20,
            openingHours: data.openingHours || '08:30 – 21:00',
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (skipNextAutocompleteRef.current) {
      skipNextAutocompleteRef.current = false;
      return;
    }
    const q = addressQuery.trim();
    if (q.length < 3) {
      setSuggestions([]);
      return;
    }

    const timer = window.setTimeout(async () => {
      setSearchingPlaces(true);
      try {
        const res = await fetch('/api/delivery/autocomplete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ input: q }),
        });
        const data = (await res.json()) as { suggestions?: PlaceSuggestion[] };
        if (res.ok) {
          setSuggestions(data.suggestions || []);
          setShowDropdown(true);
        }
      } catch {
        // Ignore transient network errors
      } finally {
        setSearchingPlaces(false);
      }
    }, 360);

    return () => window.clearTimeout(timer);
  }, [addressQuery]);

  const handleSelectSuggestion = async (sug: PlaceSuggestion) => {
    skipNextAutocompleteRef.current = true;
    setAddressQuery(sug.fullText);
    setSuggestions([]);
    setShowDropdown(false);
    setValidatingRoute(true);
    setRouteResult(null);
    setRouteError(null);

    try {
      const res = await fetch('/api/delivery/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ placeId: sug.placeId }),
      });
      const data = (await res.json()) as {
        validation?: RouteValidationResult;
        error?: string;
      };
      if (!res.ok || !data.validation) {
        setRouteError(data.error || 'Chưa thể tính khoảng cách tới vị trí này.');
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
        setRouteError(data.error || 'Chưa tìm thấy đường tới điểm vừa ghim.');
      } else {
        skipNextAutocompleteRef.current = true;
        setAddressQuery(data.validation.formattedAddress);
        setRouteResult(data.validation);
      }
    } catch {
      setRouteError('Không thể xác định khoảng cách tại vị trí này.');
    } finally {
      setValidatingRoute(false);
    }
  };

  const telHref = `tel:${settings.storePhone.replace(/\s+/g, '')}`;

  return (
    <div className="sweet-container" style={{ paddingBlock: '44px 88px' }}>
      <Reveal>
        <div style={{ marginBottom: '32px', maxWidth: '600px' }}>
          <h1 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
            Ghé tiệm &amp; Liên hệ&nbsp;SWEET
          </h1>
          <p style={{ color: 'var(--color-ink-soft)', marginTop: '8px', lineHeight: 1.6 }}>
            Website giới thiệu menu và các mẫu bánh thực tế của tiệm. Để hỏi bánh trong ngày hoặc
            hẹn làm mẫu Bento riêng, bạn ghé trực tiếp cửa hàng, nhắn qua Facebook, Zalo hoặc gọi
            điện cho tụi mình&nbsp;nhé.
          </p>
        </div>
      </Reveal>

      <div className="customizer-layout">
        {/* Left: Store Info & Direct Contact Channels */}
        <Reveal yOffset={18}>
          <div
            style={{
              backgroundColor: 'var(--color-cream-elevated)',
              borderRadius: '20px',
              border: '1px solid var(--color-border-strong)',
              padding: 'clamp(20px, 4vw, 30px)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            <h2 className="font-display" style={{ fontSize: '1.45rem' }}>
              Thông tin cửa&nbsp;hàng
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <MapPin size={19} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--color-chocolate)' }} />
                <div>
                  <strong style={{ display: 'block', marginBottom: '2px' }}>Địa chỉ tiệm</strong>
                  <a
                    href={getGoogleMapsUrl(settings.storeAddress)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-map-link"
                  >
                    {settings.storeAddress} <ArrowUpRight size={14} style={{ display: 'inline' }} />
                  </a>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <Clock size={19} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--color-chocolate)' }} />
                <div>
                  <strong style={{ display: 'block', marginBottom: '2px' }}>Giờ mở cửa</strong>
                  <span style={{ color: 'var(--color-ink-soft)' }}>
                    {settings.openingHours} (Mỗi ngày)
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <Phone size={19} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--color-chocolate)' }} />
                <div>
                  <strong style={{ display: 'block', marginBottom: '2px' }}>Gọi điện &amp; Zalo</strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                    <a href={telHref} className="inline-map-link">
                      {settings.storePhone}
                    </a>
                    <span style={{ color: 'var(--color-ink-muted)' }}>·</span>
                    <a
                      href={settings.storeZalo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-map-link"
                    >
                      Zalo ({settings.storePhone}) <ArrowUpRight size={13} style={{ display: 'inline' }} />
                    </a>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <MessageCircle size={19} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--color-chocolate)' }} />
                <div>
                  <strong style={{ display: 'block', marginBottom: '2px' }}>Facebook / Messenger</strong>
                  <a
                    href={settings.storeFacebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-map-link"
                  >
                    Trang Facebook chính thức của SWEET <ArrowUpRight size={13} style={{ display: 'inline' }} />
                  </a>
                </div>
              </div>
            </div>

            <div
              style={{
                paddingTop: '16px',
                borderTop: '1px solid var(--color-border)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '10px',
              }}
            >
              <a
                href={settings.storeFacebook}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-butter"
              >
                <MessageCircle size={16} /> Nhắn Facebook
              </a>

              <a
                href={settings.storeZalo}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <MessageCircle size={16} /> Nhắn Zalo
              </a>

              <a href={telHref} className="btn btn-outline">
                <Phone size={15} /> {settings.storePhone}
              </a>
            </div>

            <a
              href={getGoogleMapsUrl(settings.storeAddress)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
              style={{ width: '100%' }}
            >
              Mở chỉ đường trên Google Maps <ArrowUpRight size={16} />
            </a>
          </div>
        </Reveal>

        {/* Right: Interactive Store Map & Distance Reference Checker */}
        <Reveal delayMs={90} yOffset={18}>
          <div
            style={{
              backgroundColor: 'var(--color-cream-elevated)',
              borderRadius: '20px',
              border: '1px solid var(--color-border-strong)',
              padding: 'clamp(20px, 4vw, 28px)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div>
              <h2 className="font-display" style={{ fontSize: '1.35rem' }}>
                Bản đồ &amp; Xem đường đến&nbsp;tiệm
              </h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--color-ink-soft)', marginTop: '4px' }}>
                Xem vị trí tiệm tại Hòa Hưng hoặc ghim thử vị trí của bạn để xem lộ trình và ước
                lượng khoảng cách di chuyển tới&nbsp;SWEET.
              </p>
            </div>

            <OsmDeliveryMap
              storeAddress={settings.storeAddress}
              maxDeliveryDistanceKm={settings.maxDeliveryDistanceKm}
              routeResult={routeResult}
              interactivePin={true}
              onMapClick={handleMapClickPin}
            />

            <div className="field-group" style={{ position: 'relative' }}>
              <label htmlFor="ref-address" className="field-label">
                Tra thử khoảng cách đến tiệm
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
                  id="ref-address"
                  type="text"
                  autoComplete="off"
                  value={addressQuery}
                  onChange={(e) => {
                    setAddressQuery(e.target.value);
                    if (routeResult || routeError) {
                      setRouteResult(null);
                      setRouteError(null);
                    }
                  }}
                  onFocus={() => {
                    if (suggestions.length > 0) setShowDropdown(true);
                  }}
                  placeholder="Nhập tên đường, quận để đo thử số km tới tiệm..."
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
                    maxHeight: '240px',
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
                  backgroundColor: 'var(--color-success-bg)',
                  border: '1.5px solid var(--color-success)',
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start',
                }}
              >
                <CheckCircle2
                  size={20}
                  color="var(--color-success)"
                  style={{ flexShrink: 0, marginTop: '2px' }}
                />
                <div style={{ fontSize: '0.86rem', lineHeight: 1.45 }}>
                  <strong
                    style={{
                      color: 'var(--color-success)',
                      display: 'block',
                    }}
                  >
                    Quãng đường tới tiệm khoảng {routeResult.distanceKm}&nbsp;km
                    {routeResult.durationText ? ` (${routeResult.durationText})` : ''}
                  </strong>
                  <div style={{ color: 'var(--color-ink-soft)', marginTop: '3px', fontSize: '0.82rem' }}>
                    {routeResult.formattedAddress}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
