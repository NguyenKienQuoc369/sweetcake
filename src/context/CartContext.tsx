'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CartItem, ItemCustomization, Order } from '@/types/sweet';

const CART_STORAGE_KEY = 'sweet_patisserie_cart_v1';
const ORDERS_BACKUP_KEY = 'sweet_patisserie_recent_orders_v1';

export interface AddToCartPayload {
  productId: string;
  productSlug: string;
  productName: string;
  unitLabel: string;
  unitPrice: number;
  quantity: number;
  thumbnail: string;
  customization: ItemCustomization;
}

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  totalItems: number;
  subtotal: number;
  isDrawerOpen: boolean;
  badgePulseKey: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (payload: AddToCartPayload, openCartDrawer?: boolean) => CartItem;
  replaceItem: (cartItemId: string, payload: AddToCartPayload) => CartItem | null;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  getItemById: (cartItemId: string) => CartItem | undefined;
  saveLocalOrderBackup: (order: Order) => void;
  getLocalOrderBackup: (orderId: string) => Order | null;
}

const CartContext = createContext<CartContextValue | null>(null);

function makeCartItemId(): string {
  return `ci_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [badgePulseKey, setBadgePulseKey] = useState(0);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Handle quota limits gracefully (e.g. large reference images)
    }
  }, [items, hydrated]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((payload: AddToCartPayload, shouldOpenDrawer = true): CartItem => {
    const newItem: CartItem = {
      cartItemId: makeCartItemId(),
      productId: payload.productId,
      productSlug: payload.productSlug,
      productName: payload.productName,
      unitLabel: payload.unitLabel,
      unitPrice: payload.unitPrice,
      quantity: payload.quantity,
      subtotal: payload.unitPrice * payload.quantity,
      thumbnail: payload.thumbnail,
      customization: payload.customization,
      addedAt: new Date().toISOString(),
    };

    setItems((prev) => {
      // Merge only if standard item with identical empty/same note
      if (payload.customization.type === 'standard') {
        const incomingNote = payload.customization.customerNotes || '';
        const existingIdx = prev.findIndex(
          (it) =>
            it.productId === payload.productId &&
            it.customization.type === 'standard' &&
            (it.customization.customerNotes || '') === incomingNote
        );
        if (existingIdx !== -1) {
          const next = [...prev];
          const mergedQty = next[existingIdx].quantity + payload.quantity;
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: mergedQty,
            subtotal: mergedQty * next[existingIdx].unitPrice,
          };
          return next;
        }
      }
      return [newItem, ...prev];
    });

    setBadgePulseKey((k) => k + 1);
    if (shouldOpenDrawer) {
      setIsDrawerOpen(true);
    }
    return newItem;
  }, []);

  const replaceItem = useCallback(
    (cartItemId: string, payload: AddToCartPayload): CartItem | null => {
      let updatedItem: CartItem | null = null;
      setItems((prev) =>
        prev.map((it) => {
          if (it.cartItemId !== cartItemId) return it;
          updatedItem = {
            ...it,
            unitPrice: payload.unitPrice,
            quantity: payload.quantity,
            subtotal: payload.unitPrice * payload.quantity,
            thumbnail: payload.thumbnail,
            customization: payload.customization,
          };
          return updatedItem;
        })
      );
      setBadgePulseKey((k) => k + 1);
      return updatedItem;
    },
    []
  );

  const updateQuantity = useCallback((cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((it) => it.cartItemId !== cartItemId));
      return;
    }
    setItems((prev) =>
      prev.map((it) =>
        it.cartItemId === cartItemId
          ? {
              ...it,
              quantity,
              subtotal: quantity * it.unitPrice,
            }
          : it
      )
    );
    setBadgePulseKey((k) => k + 1);
  }, []);

  const removeItem = useCallback((cartItemId: string) => {
    setItems((prev) => prev.filter((it) => it.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getItemById = useCallback(
    (cartItemId: string) => items.find((it) => it.cartItemId === cartItemId),
    [items]
  );

  const saveLocalOrderBackup = useCallback((order: Order) => {
    try {
      const raw = window.localStorage.getItem(ORDERS_BACKUP_KEY);
      const list = raw ? (JSON.parse(raw) as Order[]) : [];
      const filtered = list.filter((o) => o.id !== order.id);
      window.localStorage.setItem(ORDERS_BACKUP_KEY, JSON.stringify([order, ...filtered].slice(0, 15)));
    } catch {
      // Ignore localStorage quota issues
    }
  }, []);

  const getLocalOrderBackup = useCallback((orderId: string): Order | null => {
    try {
      const raw = window.localStorage.getItem(ORDERS_BACKUP_KEY);
      if (!raw) return null;
      const list = JSON.parse(raw) as Order[];
      return list.find((o) => o.id.toUpperCase() === orderId.toUpperCase()) ?? null;
    } catch {
      return null;
    }
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.subtotal, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      hydrated,
      totalItems,
      subtotal,
      isDrawerOpen,
      badgePulseKey,
      openDrawer,
      closeDrawer,
      addItem,
      replaceItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemById,
      saveLocalOrderBackup,
      getLocalOrderBackup,
    }),
    [
      items,
      hydrated,
      totalItems,
      subtotal,
      isDrawerOpen,
      badgePulseKey,
      openDrawer,
      closeDrawer,
      addItem,
      replaceItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemById,
      saveLocalOrderBackup,
      getLocalOrderBackup,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
