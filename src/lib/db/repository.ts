import fs from 'fs';
import path from 'path';
import { DEFAULT_STORE_SETTINGS, INITIAL_PRODUCTS } from '@/data/catalog';
import { Order, OrderStatus, Product, StoreSettings } from '@/types/sweet';

export interface SweetRepository {
  readonly adapterName: string;
  getProducts(): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  updateProduct(productId: string, patch: Partial<Product>): Promise<Product | null>;
  getOrders(): Promise<Order[]>;
  getOrderById(orderId: string): Promise<Order | null>;
  createOrder(order: Order): Promise<Order>;
  updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    options?: {
      adminNotes?: string;
      appendEmailEvent?: Order['emailEvents'][number];
    }
  ): Promise<Order | null>;
  getSettings(): Promise<StoreSettings>;
  updateSettings(patch: Partial<StoreSettings>): Promise<StoreSettings>;
}

interface StoreSnapshot {
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
}

declare global {
  // eslint-disable-next-line no-var
  var __sweetStoreMemory: StoreSnapshot | undefined;
}

function resolveStorageFilePath(): string {
  // On Vercel serverless functions, process.cwd() is read-only; /tmp is writable.
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join('/tmp', 'sweet-patisserie-store.json');
  }
  return path.join(process.cwd(), '.data', 'sweet-patisserie-store.json');
}

function createInitialSnapshot(): StoreSnapshot {
  const defaultMaxKm = Number(process.env.SWEET_STORE_DEFAULT_MAX_KM);
  return {
    products: structuredClone(INITIAL_PRODUCTS),
    orders: [],
    settings: {
      ...structuredClone(DEFAULT_STORE_SETTINGS),
      storeAddress: process.env.SWEET_STORE_ADDRESS || DEFAULT_STORE_SETTINGS.storeAddress,
      maxDeliveryDistanceKm:
        Number.isFinite(defaultMaxKm) && defaultMaxKm > 0
          ? defaultMaxKm
          : DEFAULT_STORE_SETTINGS.maxDeliveryDistanceKm,
    },
  };
}

/**
 * Default Zero-Config Portable JSON + Memory Adapter.
 * Works immediately in local dev (.data/sweet-patisserie-store.json) and Vercel previews (/tmp),
 * allowing full front-to-back testing before locking in Neon / Supabase / Vercel Postgres / MongoDB.
 */
class PortableJsonRepository implements SweetRepository {
  readonly adapterName = process.env.VERCEL ? 'portable-vercel-tmp' : 'portable-local-json';
  private filePath = resolveStorageFilePath();

  private readSnapshot(): StoreSnapshot {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw) as StoreSnapshot;
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.orders) && parsed.settings) {
          // Sync latest catalog copy/flavors while preserving admin-edited price & inventory
          parsed.products = INITIAL_PRODUCTS.map((seedProd) => {
            const saved = parsed.products.find((p) => p.id === seedProd.id);
            if (!saved) return structuredClone(seedProd);
            return {
              ...structuredClone(seedProd),
              price: saved.price,
              inStock: saved.inStock,
              stockCount: saved.stockCount,
              isBestSeller:
                typeof saved.isBestSeller === 'boolean'
                  ? saved.isBestSeller
                  : seedProd.isBestSeller,
            };
          });
          if (
            parsed.settings.storeAddress ===
            '58 Đồng Nai, phường Hòa Hưng, Quận 10, Ho Chi Minh City, Vietnam'
          ) {
            parsed.settings.storeAddress = DEFAULT_STORE_SETTINGS.storeAddress;
          }
          if (!parsed.settings.storePhone || parsed.settings.storePhone === '0909 202 658') {
            parsed.settings.storePhone = DEFAULT_STORE_SETTINGS.storePhone;
          }
          if (
            !parsed.settings.storeZalo ||
            parsed.settings.storeZalo === 'https://zalo.me/0909202658'
          ) {
            parsed.settings.storeZalo = DEFAULT_STORE_SETTINGS.storeZalo;
          }
          if (!parsed.settings.storeFacebook) {
            parsed.settings.storeFacebook = DEFAULT_STORE_SETTINGS.storeFacebook;
          }
          global.__sweetStoreMemory = parsed;
          return parsed;
        }
      }
    } catch {
      // Fallback to in-memory snapshot if filesystem read fails
    }

    if (!global.__sweetStoreMemory) {
      global.__sweetStoreMemory = createInitialSnapshot();
      this.writeSnapshot(global.__sweetStoreMemory);
    }
    return global.__sweetStoreMemory;
  }

  private writeSnapshot(snapshot: StoreSnapshot): void {
    global.__sweetStoreMemory = snapshot;
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.filePath, JSON.stringify(snapshot, null, 2), 'utf-8');
    } catch {
      // Keep running with global.__sweetStoreMemory even on restricted read-only environments
    }
  }

  async getProducts(): Promise<Product[]> {
    return this.readSnapshot().products;
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const products = this.readSnapshot().products;
    return products.find((p) => p.slug === slug) ?? null;
  }

  async updateProduct(productId: string, patch: Partial<Product>): Promise<Product | null> {
    const snapshot = this.readSnapshot();
    const idx = snapshot.products.findIndex((p) => p.id === productId);
    if (idx === -1) return null;

    const updated: Product = {
      ...snapshot.products[idx],
      ...patch,
      id: snapshot.products[idx].id,
      slug: snapshot.products[idx].slug,
    };
    snapshot.products[idx] = updated;
    this.writeSnapshot(snapshot);
    return updated;
  }

  async getOrders(): Promise<Order[]> {
    const snapshot = this.readSnapshot();
    return [...snapshot.orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getOrderById(orderId: string): Promise<Order | null> {
    const snapshot = this.readSnapshot();
    return (
      snapshot.orders.find((o) => o.id.toUpperCase() === orderId.trim().toUpperCase()) ?? null
    );
  }

  async createOrder(order: Order): Promise<Order> {
    const snapshot = this.readSnapshot();
    snapshot.orders.unshift(order);

    // Decrement product stock counts cleanly
    for (const item of order.items) {
      const pIdx = snapshot.products.findIndex((p) => p.id === item.productId);
      if (pIdx !== -1) {
        const nextCount = Math.max(0, snapshot.products[pIdx].stockCount - item.quantity);
        snapshot.products[pIdx] = {
          ...snapshot.products[pIdx],
          stockCount: nextCount,
          inStock: nextCount > 0 ? snapshot.products[pIdx].inStock : false,
        };
      }
    }

    this.writeSnapshot(snapshot);
    return order;
  }

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    options?: {
      adminNotes?: string;
      appendEmailEvent?: Order['emailEvents'][number];
    }
  ): Promise<Order | null> {
    const snapshot = this.readSnapshot();
    const idx = snapshot.orders.findIndex(
      (o) => o.id.toUpperCase() === orderId.trim().toUpperCase()
    );
    if (idx === -1) return null;

    const existing = snapshot.orders[idx];
    const now = new Date().toISOString();
    const emailEvents = options?.appendEmailEvent
      ? [...existing.emailEvents, options.appendEmailEvent]
      : existing.emailEvents;

    const updated: Order = {
      ...existing,
      status,
      adminNotes: options?.adminNotes !== undefined ? options.adminNotes : existing.adminNotes,
      emailEvents,
      updatedAt: now,
      confirmedAt: status === 'CONFIRMED' ? existing.confirmedAt || now : existing.confirmedAt,
    };

    snapshot.orders[idx] = updated;
    this.writeSnapshot(snapshot);
    return updated;
  }

  async getSettings(): Promise<StoreSettings> {
    return this.readSnapshot().settings;
  }

  async updateSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
    const snapshot = this.readSnapshot();
    snapshot.settings = {
      ...snapshot.settings,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.writeSnapshot(snapshot);
    return snapshot.settings;
  }
}

/**
 * Optional Supabase / PostgREST HTTP Adapter (Zero native dependencies on Vercel).
 * Automatically activates when DB_ADAPTER=supabase and SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set.
 */
class SupabaseRestRepository implements SweetRepository {
  readonly adapterName = 'supabase-postgrest';
  private baseUrl: string;
  private apiKey: string;
  private fallback = new PortableJsonRepository();

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.apiKey = apiKey;
  }

  private headers() {
    return {
      apikey: this.apiKey,
      Authorization: `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    };
  }

  async getProducts(): Promise<Product[]> {
    const res = await fetch(`${this.baseUrl}/rest/v1/sweet_products?select=payload&order=sort_order.asc`, {
      headers: this.headers(),
      cache: 'no-store',
    });
    if (!res.ok) return this.fallback.getProducts();
    const rows = (await res.json()) as { payload: Product }[];
    return rows.length > 0 ? rows.map((r) => r.payload) : this.fallback.getProducts();
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const products = await this.getProducts();
    return products.find((p) => p.slug === slug) ?? null;
  }

  async updateProduct(productId: string, patch: Partial<Product>): Promise<Product | null> {
    const products = await this.getProducts();
    const current = products.find((p) => p.id === productId);
    if (!current) return null;
    const updated: Product = { ...current, ...patch, id: current.id, slug: current.slug };
    const res = await fetch(`${this.baseUrl}/rest/v1/sweet_products?id=eq.${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      headers: this.headers(),
      body: JSON.stringify({ payload: updated, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) return this.fallback.updateProduct(productId, patch);
    return updated;
  }

  async getOrders(): Promise<Order[]> {
    const res = await fetch(`${this.baseUrl}/rest/v1/sweet_orders?select=payload&order=created_at.desc`, {
      headers: this.headers(),
      cache: 'no-store',
    });
    if (!res.ok) return this.fallback.getOrders();
    const rows = (await res.json()) as { payload: Order }[];
    return rows.map((r) => r.payload);
  }

  async getOrderById(orderId: string): Promise<Order | null> {
    const res = await fetch(
      `${this.baseUrl}/rest/v1/sweet_orders?id=eq.${encodeURIComponent(orderId.toUpperCase())}&select=payload`,
      { headers: this.headers(), cache: 'no-store' }
    );
    if (!res.ok) return this.fallback.getOrderById(orderId);
    const rows = (await res.json()) as { payload: Order }[];
    return rows[0]?.payload ?? null;
  }

  async createOrder(order: Order): Promise<Order> {
    const res = await fetch(`${this.baseUrl}/rest/v1/sweet_orders`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        id: order.id,
        status: order.status,
        customer_phone: order.customer.phone,
        customer_email: order.customer.email,
        total_amount: order.totalAmount,
        payload: order,
        created_at: order.createdAt,
        updated_at: order.updatedAt,
      }),
    });
    if (!res.ok) return this.fallback.createOrder(order);
    return order;
  }

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    options?: {
      adminNotes?: string;
      appendEmailEvent?: Order['emailEvents'][number];
    }
  ): Promise<Order | null> {
    const existing = await this.getOrderById(orderId);
    if (!existing) return null;
    const now = new Date().toISOString();
    const updated: Order = {
      ...existing,
      status,
      adminNotes: options?.adminNotes !== undefined ? options.adminNotes : existing.adminNotes,
      emailEvents: options?.appendEmailEvent
        ? [...existing.emailEvents, options.appendEmailEvent]
        : existing.emailEvents,
      updatedAt: now,
      confirmedAt: status === 'CONFIRMED' ? existing.confirmedAt || now : existing.confirmedAt,
    };
    const res = await fetch(
      `${this.baseUrl}/rest/v1/sweet_orders?id=eq.${encodeURIComponent(existing.id)}`,
      {
        method: 'PATCH',
        headers: this.headers(),
        body: JSON.stringify({ status, payload: updated, updated_at: now }),
      }
    );
    if (!res.ok) return this.fallback.updateOrderStatus(orderId, status, options);
    return updated;
  }

  async getSettings(): Promise<StoreSettings> {
    const res = await fetch(`${this.baseUrl}/rest/v1/sweet_settings?id=eq.default&select=payload`, {
      headers: this.headers(),
      cache: 'no-store',
    });
    if (!res.ok) return this.fallback.getSettings();
    const rows = (await res.json()) as { payload: StoreSettings }[];
    return rows[0]?.payload ?? this.fallback.getSettings();
  }

  async updateSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
    const current = await this.getSettings();
    const updated: StoreSettings = { ...current, ...patch, updatedAt: new Date().toISOString() };
    const res = await fetch(`${this.baseUrl}/rest/v1/sweet_settings`, {
      method: 'POST',
      headers: { ...this.headers(), Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({ id: 'default', payload: updated, updated_at: updated.updatedAt }),
    });
    if (!res.ok) return this.fallback.updateSettings(patch);
    return updated;
  }
}

let cachedRepository: SweetRepository | null = null;

export function getRepository(): SweetRepository {
  if (cachedRepository) return cachedRepository;

  if (
    process.env.DB_ADAPTER === 'supabase' &&
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    cachedRepository = new SupabaseRestRepository(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
    return cachedRepository;
  }

  cachedRepository = new PortableJsonRepository();
  return cachedRepository;
}
