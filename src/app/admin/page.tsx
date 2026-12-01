'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Lock,
  RefreshCw,
  CheckCircle2,
  Package,
  Settings as SettingsIcon,
  BarChart3,
  ClipboardList,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { Order, OrderStatus, Product, StoreSettings } from '@/types/sweet';
import { formatDateTimeVN, formatVND } from '@/lib/format';
import { CustomizationSummary } from '@/components/cart/CustomizationSummary';

const ADMIN_SESSION_KEY = 'sweet_admin_passcode_v1';

interface AdminOverviewResponse {
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
  diagnostics: {
    dbAdapter: string;
    mapProvider: string;
    resendConfigured: boolean;
  };
}

export default function AdminDashboardPage() {
  const [passcode, setPasscode] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'settings' | 'stats'>('orders');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [diagnostics, setDiagnostics] = useState<AdminOverviewResponse['diagnostics'] | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((curr) => (curr === msg ? null : curr)), 3200);
  };

  const fetchDashboardData = useCallback(async (codeToUse: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { 'x-admin-passcode': codeToUse },
        cache: 'no-store',
      });
      if (!res.ok) {
        setAuthenticated(false);
        setAuthError('Mã quản trị không đúng. (Mặc định thử nghiệm: sweet2026)');
        return;
      }
      const data = (await res.json()) as AdminOverviewResponse;
      setProducts(data.products);
      setOrders(data.orders);
      setSettings(data.settings);
      setDiagnostics(data.diagnostics);
      setAuthenticated(true);
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, codeToUse);
    } catch {
      setAuthError('Không thể kết nối máy chủ Admin.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (saved) {
      setPasscode(saved);
      fetchDashboardData(saved);
    }
  }, [fetchDashboardData]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDashboardData(passcode);
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': passcode,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const data = (await res.json()) as { order: Order };
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      notify(
        nextStatus === 'CONFIRMED'
          ? `Đã XÁC NHẬN đơn #${orderId} và gửi email thông báo cho khách!`
          : `Đã cập nhật đơn #${orderId} sang ${nextStatus}.`
      );
    }
  };

  const handleUpdateProduct = async (productId: string, patch: Partial<Product>) => {
    const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': passcode,
      },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { product: Product };
      setProducts((prev) => prev.map((p) => (p.id === productId ? data.product : p)));
      notify(`Đã lưu cập nhật cho "${data.product.name}".`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': passcode,
      },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      const data = (await res.json()) as { settings: StoreSettings };
      setSettings(data.settings);
      notify(
        `Đã lưu cấu hình! Bán kính giao bánh tối đa hiện tại: ${data.settings.maxDeliveryDistanceKm} km.`
      );
    }
  };

  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'CANCELLED');
    const processingCount = orders.filter((o) => o.status === 'PROCESSING').length;
    const confirmedCount = orders.filter((o) => o.status === 'CONFIRMED').length;
    const totalOrderValue = activeOrders.reduce((s, o) => s + o.totalAmount, 0);
    return {
      totalOrders: orders.length,
      processingCount,
      confirmedCount,
      totalOrderValue,
    };
  }, [orders]);

  const filteredOrders = useMemo(
    () =>
      statusFilter === 'ALL'
        ? orders
        : orders.filter((o) => o.status === statusFilter),
    [orders, statusFilter]
  );

  // Neutral Login Gate
  if (!authenticated) {
    return (
      <div className="sweet-container" style={{ paddingBlock: '72px 96px', maxWidth: '460px' }}>
        <form
          onSubmit={handleLogin}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            border: '1.5px solid var(--color-border-strong)',
            padding: '32px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Lock size={20} />
            <h1 style={{ fontSize: '1.35rem', fontWeight: 700 }}>SWEET Admin Dashboard</h1>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--color-ink-soft)' }}>
            Nhập mã quản trị viên (cấu hình qua biến môi trường <code>ADMIN_PASSCODE</code> trên
            Vercel) để quản lý đơn hàng, tồn kho và bán kính giao bánh.
          </p>

          <div className="field-group">
            <label htmlFor="admin-pass" className="field-label">
              Mã quản trị (Passcode)
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Nhập mã quản trị..."
              className="field-input"
            />
          </div>

          {authError && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                backgroundColor: 'var(--color-error-bg)',
                color: 'var(--color-error)',
                fontSize: '0.84rem',
                fontWeight: 600,
              }}
            >
              {authError}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary btn-rect">
            {loading ? 'Đang xác thực...' : 'Đăng nhập Quản trị'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#F4F3F0', minHeight: '82vh', paddingBlock: '32px 80px' }}>
      <div className="sweet-container" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Neutral Dashboard Top Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Neutral Operations Console
            </span>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 700 }}>Quản trị Tiệm bánh SWEET</h1>
          </div>

          <button
            type="button"
            onClick={() => fetchDashboardData(passcode)}
            className="btn btn-outline btn-rect btn-sm"
            style={{ backgroundColor: '#FFFFFF' }}
          >
            <RefreshCw size={15} /> Làm mới dữ liệu
          </button>
        </div>

        {toastMsg && (
          <div
            role="status"
            style={{
              padding: '12px 16px',
              borderRadius: '10px',
              backgroundColor: '#171717',
              color: '#F8F5EF',
              fontSize: '0.88rem',
              fontWeight: 600,
            }}
          >
            {toastMsg}
          </div>
        )}

        {/* KPI Summary Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '14px',
          }}
        >
          <div style={{ backgroundColor: '#FFFFFF', padding: '18px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)', fontWeight: 600 }}>
              Đơn chờ gọi xác nhận (PROCESSING)
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '4px', color: '#8A5B13' }}>
              {stats.processingCount}
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', padding: '18px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)', fontWeight: 600 }}>
              Đơn đã chốt thực hiện (CONFIRMED)
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '4px', color: 'var(--color-success)' }}>
              {stats.confirmedCount}
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', padding: '18px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)', fontWeight: 600 }}>
              Tổng số đơn hàng
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '4px' }}>
              {stats.totalOrders}
            </div>
          </div>

          <div style={{ backgroundColor: '#FFFFFF', padding: '18px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)', fontWeight: 600 }}>
              Giá trị đơn ước tính (Thu khi giao)
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '4px' }}>
              {formatVND(stats.totalOrderValue)}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'orders', label: 'Quản lý Đơn hàng', icon: ClipboardList },
            { id: 'products', label: 'Sản phẩm & Tồn kho', icon: Package },
            { id: 'settings', label: 'Cấu hình Giao hàng (OSM + OSRM)', icon: SettingsIcon },
            { id: 'stats', label: 'Thống kê & Hạ tầng', icon: BarChart3 },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as typeof activeTab)}
                className={`btn btn-rect btn-sm ${active ? 'btn-primary' : 'btn-outline'}`}
                style={{ backgroundColor: active ? 'var(--color-ink)' : '#FFFFFF' }}
              >
                <Icon size={15} /> {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: ORDER MANAGEMENT */}
        {activeTab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              {(['ALL', 'PROCESSING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`chip ${statusFilter === st ? 'chip-active' : ''}`}
                  style={{ backgroundColor: statusFilter === st ? 'var(--color-ink)' : '#FFFFFF' }}
                >
                  {st === 'ALL' ? 'Tất cả đơn' : st}
                </button>
              ))}
            </div>

            {filteredOrders.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  padding: '40px',
                  borderRadius: '12px',
                  border: '1px solid var(--color-border)',
                  textAlign: 'center',
                  color: 'var(--color-ink-muted)',
                }}
              >
                Chưa có đơn bánh nào trong mục này.
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid var(--color-border-strong)',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                  }}
                >
                  {/* Order Top Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '1.1rem' }}>#{order.id}</strong>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: '999px',
                            fontSize: '0.75rem',
                            fontWeight: 800,
                            backgroundColor:
                              order.status === 'PROCESSING'
                                ? 'var(--color-butter)'
                                : order.status === 'CONFIRMED'
                                ? 'var(--color-mint)'
                                : '#EAE8E3',
                            border: '1px solid var(--color-ink)',
                          }}
                        >
                          {order.status}
                        </span>
                        <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
                          {formatDateTimeVN(order.createdAt)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '6px', fontSize: '0.88rem' }}>
                        <span>
                          Khách: <strong>{order.customer.fullName}</strong>
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Phone size={14} /> <strong>{order.customer.phone}</strong>
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Mail size={14} /> {order.customer.email}
                        </span>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.76rem', color: 'var(--color-ink-muted)' }}>
                        Thu trực tiếp khi giao/nhận
                      </div>
                      <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                        {formatVND(order.totalAmount)}
                      </div>
                    </div>
                  </div>

                  {/* Delivery / Pickup Details */}
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      backgroundColor: '#F8F7F4',
                      fontSize: '0.86rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    {order.fulfillmentMethod === 'DELIVERY' && order.deliveryDetails ? (
                      <>
                        <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <MapPin size={15} /> GIAO HÀNG TẬN NƠI · {order.deliveryDetails.distanceKm} km ({order.deliveryDetails.distanceMeters} m)
                        </div>
                        <div>Địa chỉ bản đồ: {order.deliveryDetails.formattedAddress}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--color-ink-muted)' }}>
                          OSM ID: {order.deliveryDetails.placeId} · Tọa độ: {order.deliveryDetails.latitude.toFixed(5)}, {order.deliveryDetails.longitude.toFixed(5)}
                        </div>
                        {order.deliveryDetails.apartmentOrBuilding && (
                          <div>Căn hộ / Tòa nhà: <strong>{order.deliveryDetails.apartmentOrBuilding}</strong></div>
                        )}
                        {order.deliveryDetails.deliveryInstructions && (
                          <div>Hướng dẫn giao: <em>{order.deliveryDetails.deliveryInstructions}</em></div>
                        )}
                      </>
                    ) : (
                      <div>
                        <strong>NHẬN TẠI TIỆM:</strong> {order.pickupStoreAddress}
                      </div>
                    )}
                    {order.customer.preferredDeliveryTime && (
                      <div>Khung giờ khách hẹn: <strong>{order.customer.preferredDeliveryTime}</strong></div>
                    )}
                    {order.customer.orderNote && (
                      <div>Ghi chú đơn: <em>{order.customer.orderNote}</em></div>
                    )}
                  </div>

                  {/* Order Items (Including Bento Reference Image Preview) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {order.items.map((it) => (
                      <div
                        key={it.cartItemId}
                        style={{
                          display: 'flex',
                          gap: '12px',
                          alignItems: 'center',
                          padding: '10px',
                          borderRadius: '10px',
                          border: '1px solid var(--color-border)',
                        }}
                      >
                        <img
                          src={it.thumbnail}
                          alt={it.productName}
                          onClick={() => setPreviewImage(it.thumbnail)}
                          style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '8px',
                            objectFit: 'cover',
                            cursor: 'zoom-in',
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <strong>
                              {it.productName} × {it.quantity}
                            </strong>
                            <strong>{formatVND(it.subtotal)}</strong>
                          </div>
                          <CustomizationSummary customization={it.customization} />
                          {it.customization.type === 'bento-cake' &&
                            it.customization.mode === 'upload' &&
                            it.customization.uploadedImageDataUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewImage(it.customization.type === 'bento-cake' ? it.customization.uploadedImageDataUrl || null : null)
                                }
                                style={{
                                  marginTop: '6px',
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--color-chocolate)',
                                  fontWeight: 700,
                                  fontSize: '0.78rem',
                                  textDecoration: 'underline',
                                }}
                              >
                                Xem ảnh mẫu Bento khách tải lên ↗
                              </button>
                            )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Admin Action Row */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px',
                      paddingTop: '8px',
                      borderTop: '1px solid var(--color-border)',
                    }}
                  >
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                      CONFIRMED = Đã gọi điện xác nhận thực hiện đơn (Không phải trạng thái đã thu tiền).
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {order.status === 'PROCESSING' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateOrderStatus(order.id, 'CONFIRMED')}
                          className="btn btn-butter btn-rect btn-sm"
                        >
                          <CheckCircle2 size={15} /> Đã gọi khách · Xác nhận đơn (CONFIRMED)
                        </button>
                      )}
                      {order.status === 'CONFIRMED' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateOrderStatus(order.id, 'COMPLETED')}
                          className="btn btn-primary btn-rect btn-sm"
                        >
                          Hoàn tất giao bánh (COMPLETED)
                        </button>
                      )}
                      {order.status !== 'CANCELLED' && order.status !== 'COMPLETED' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateOrderStatus(order.id, 'CANCELLED')}
                          className="btn btn-outline btn-rect btn-sm"
                          style={{ color: 'var(--color-error)' }}
                        >
                          Hủy đơn
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: PRODUCT & INVENTORY MANAGEMENT */}
        {activeTab === 'products' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {products.map((prod) => (
              <div
                key={prod.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1px solid var(--color-border-strong)',
                  padding: '18px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: '16px',
                  alignItems: 'center',
                }}
              >
                <img
                  src={prod.primaryImage}
                  alt={prod.name}
                  style={{ width: '72px', height: '72px', borderRadius: '10px', objectFit: 'cover' }}
                />

                <div>
                  <strong style={{ fontSize: '1rem', display: 'block' }}>{prod.name}</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
                    /{prod.slug} · {prod.unitLabel}
                  </span>
                </div>

                <div className="field-group">
                  <label className="field-label">Giá bán (VNĐ)</label>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    defaultValue={prod.price}
                    onBlur={(e) => {
                      const next = Number(e.target.value);
                      if (Number.isFinite(next) && next !== prod.price) {
                        handleUpdateProduct(prod.id, { price: next });
                      }
                    }}
                    className="field-input"
                  />
                </div>

                <div className="field-group">
                  <label className="field-label">Tồn kho trong ngày</label>
                  <input
                    type="number"
                    min={0}
                    defaultValue={prod.stockCount}
                    onBlur={(e) => {
                      const next = Number(e.target.value);
                      if (Number.isFinite(next) && next !== prod.stockCount) {
                        handleUpdateProduct(prod.id, { stockCount: next });
                      }
                    }}
                    className="field-input"
                  />
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => handleUpdateProduct(prod.id, { inStock: !prod.inStock })}
                    className={`btn btn-rect btn-sm ${prod.inStock ? 'btn-primary' : 'btn-outline'}`}
                    style={{ width: '100%' }}
                  >
                    {prod.inStock ? 'Đang mở bán' : 'Đang tạm ngưng'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: STORE & GOOGLE MAPS DELIVERY CONFIGURATION */}
        {activeTab === 'settings' && settings && (
          <form
            onSubmit={handleSaveSettings}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              border: '1px solid var(--color-border-strong)',
              padding: '26px',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
              maxWidth: '720px',
            }}
          >
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              Cấu hình Cửa hàng & Phạm vi Giao bánh (Không cần sửa code)
            </h2>

            <div className="field-group">
              <label htmlFor="set-origin" className="field-label">
                Địa chỉ gốc của tiệm SWEET (Điểm xuất phát tính đường OSRM)
              </label>
              <input
                id="set-origin"
                type="text"
                value={settings.storeAddress}
                onChange={(e) => setSettings({ ...settings, storeAddress: e.target.value })}
                className="field-input"
              />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '16px',
              }}
            >
              <div className="field-group">
                <label htmlFor="set-max-km" className="field-label">
                  Khoảng cách giao tối đa (km)
                </label>
                <input
                  id="set-max-km"
                  type="number"
                  step="0.5"
                  min={1}
                  max={100}
                  value={settings.maxDeliveryDistanceKm}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      maxDeliveryDistanceKm: Number(e.target.value) || 20,
                    })
                  }
                  className="field-input"
                />
                <span style={{ fontSize: '0.76rem', color: 'var(--color-ink-muted)' }}>
                  Mặc định 20 km (= 20.000 mét đường bộ OSRM).
                </span>
              </div>

              <div className="field-group">
                <label htmlFor="set-phone" className="field-label">
                  Số điện thoại hotline tiệm
                </label>
                <input
                  id="set-phone"
                  type="text"
                  value={settings.storePhone}
                  onChange={(e) => setSettings({ ...settings, storePhone: e.target.value })}
                  className="field-input"
                />
              </div>
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '0.92rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={settings.enableStorePickup}
                onChange={(e) =>
                  setSettings({ ...settings, enableStorePickup: e.target.checked })
                }
                style={{ width: '18px', height: '18px' }}
              />
              Cho phép khách chọn &ldquo;Nhận bánh trực tiếp tại tiệm&rdquo; ở trang Checkout
            </label>

            <div>
              <button type="submit" className="btn btn-primary btn-rect">
                Lưu cấu hình giao hàng
              </button>
            </div>
          </form>
        )}

        {/* TAB 4: BASIC SALES STATISTICS & VERCEL / DB DIAGNOSTICS */}
        {activeTab === 'stats' && diagnostics && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '20px',
            }}
          >
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                border: '1px solid var(--color-border-strong)',
                padding: '22px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Trạng thái tích hợp Vercel</h2>
              <div style={{ fontSize: '0.88rem' }}>
                <strong>Database Adapter đang chạy:</strong>{' '}
                <code>{diagnostics.dbAdapter}</code>
              </div>
              <div style={{ fontSize: '0.88rem' }}>
                <strong>Bản đồ & Định tuyến giao hàng:</strong>{' '}
                <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>
                  {diagnostics.mapProvider}
                </span>
              </div>
              <div style={{ fontSize: '0.88rem' }}>
                <strong>Email thông báo (Resend API):</strong>{' '}
                <span style={{ fontWeight: 600 }}>
                  {diagnostics.resendConfigured
                    ? 'Đang gửi email thật qua Resend'
                    : 'Chế độ ghi log an toàn (Thêm RESEND_API_KEY để gửi mail thật)'}
                </span>
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                border: '1px solid var(--color-border-strong)',
                padding: '22px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Sản lượng theo dòng bánh</h2>
              {products.map((p) => {
                const soldCount = orders
                  .filter((o) => o.status !== 'CANCELLED')
                  .flatMap((o) => o.items)
                  .filter((it) => it.productId === p.id)
                  .reduce((sum, it) => sum + it.quantity, 0);
                return (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      paddingBlock: '6px',
                      borderBottom: '1px solid var(--color-border)',
                      fontSize: '0.9rem',
                    }}
                  >
                    <span>{p.name}</span>
                    <strong>{soldCount} phần đã đặt</strong>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bento Image Lightbox for Admin */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 130,
            backgroundColor: 'rgba(0,0,0,0.82)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
        >
          <img
            src={previewImage}
            alt="Ảnh mẫu đơn hàng"
            style={{ maxHeight: '88vh', maxWidth: '92vw', borderRadius: '14px' }}
          />
        </div>
      )}
    </div>
  );
}
