'use client';

import React from 'react';
import { ItemCustomization } from '@/types/sweet';

export function CustomizationSummary({
  customization,
  compact = false,
}: {
  customization: ItemCustomization;
  compact?: boolean;
}) {
  if (customization.type === 'macaron-box') {
    return (
      <div style={{ fontSize: '0.82rem', color: 'var(--color-ink-soft)', marginTop: '4px' }}>
        {customization.allocations.map((a) => `${a.flavorName} (${a.count} cái)`).join(' · ')}
      </div>
    );
  }

  if (customization.type === 'macaron-mini') {
    return (
      <div style={{ fontSize: '0.82rem', color: 'var(--color-ink-soft)', marginTop: '4px' }}>
        {customization.allocations.map((a) => `${a.flavorName} (${a.grams}g)`).join(' · ')}
      </div>
    );
  }

  if (customization.type === 'bento-cake') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '4px', fontSize: '0.82rem', color: 'var(--color-ink-soft)' }}>
        {customization.mode === 'preset' ? (
          <div>
            {customization.presetDesignCode} — {customization.presetDesignName}
          </div>
        ) : (
          <div>
            Ảnh mẫu riêng{!compact && customization.uploadedFileName ? ` (${customization.uploadedFileName})` : ''}
          </div>
        )}

        {customization.cakeMessage && (
          <div>Chữ trên bánh: &ldquo;{customization.cakeMessage}&rdquo;</div>
        )}
        {customization.customerNotes && (
          <div>Ghi chú: {customization.customerNotes}</div>
        )}
      </div>
    );
  }

  if (customization.type === 'cannele') {
    return (
      <div style={{ fontSize: '0.82rem', marginTop: '4px', color: 'var(--color-ink-soft)' }}>
        Vị: {customization.selectedFlavors.map((f) => f.flavorName).join(', ')}
      </div>
    );
  }

  if (customization.type === 'standard' && customization.customerNotes) {
    return (
      <div style={{ fontSize: '0.82rem', marginTop: '4px', color: 'var(--color-ink-soft)' }}>
        Ghi chú: {customization.customerNotes}
      </div>
    );
  }

  return null;
}
