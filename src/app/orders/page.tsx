'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { DaisyIcon } from '@/components/brand/BrandMotifs';

export default function OrderLookupPage() {
  const router = useRouter();
  const [orderIdInput, setOrderIdInput] = useState('');

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = orderIdInput.trim().replace(/^#/, '');
    if (!cleaned) return;
    router.push(`/orders/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="sweet-container" style={{ paddingBlock: '64px 96px', maxWidth: '620px' }}>
      <div
        style={{
          padding: '36px 28px',
          borderRadius: '24px',
          backgroundColor: 'var(--color-cream-elevated)',
          border: '1.5px solid var(--color-border-strong)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'inline-flex', justifyContent: 'center' }}>
          <DaisyIcon size={28} />
        </div>
        <h1 className="font-display" style={{ fontSize: 'var(--text-h1)' }}>
          Tra cứu đơn bánh SWEET
        </h1>
        <p style={{ color: 'var(--color-ink-soft)', fontSize: '0.95rem' }}>
          Nhập mã đơn hàng (ví dụ: <strong>SWT-261201-1234</strong>) để kiểm tra trạng thái xác nhận
          và chi tiết các món bánh bạn đã đặt.
        </p>

        <form onSubmit={handleLookup} style={{ display: 'flex', gap: '10px', marginTop: '8px', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={orderIdInput}
            onChange={(e) => setOrderIdInput(e.target.value)}
            placeholder="Nhập mã đơn bánh SWT-..."
            className="field-input"
            style={{ flex: '1 1 220px' }}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={17} /> Kiểm tra đơn
          </button>
        </form>
      </div>
    </div>
  );
}
