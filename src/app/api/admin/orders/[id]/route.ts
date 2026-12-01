import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedAdmin } from '@/lib/adminAuth';
import { getRepository } from '@/lib/db/repository';
import { sendOrderConfirmedEmail } from '@/lib/email';
import { OrderStatus } from '@/types/sweet';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = (await request.json()) as {
    status?: OrderStatus;
    adminNotes?: string;
  };

  if (
    !body.status ||
    !['PROCESSING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].includes(body.status)
  ) {
    return NextResponse.json({ error: 'Trạng thái đơn hàng không hợp lệ.' }, { status: 400 });
  }

  const repo = getRepository();
  const existing = await repo.getOrderById(id);
  if (!existing) {
    return NextResponse.json({ error: 'Không tìm thấy đơn hàng.' }, { status: 404 });
  }

  // Send Order Confirmed Email the first time status transitions to CONFIRMED (Spec Section 4)
  let confirmedEmailEvent;
  const alreadySentConfirmed = existing.emailEvents.some(
    (ev) => ev.kind === 'ORDER_CONFIRMED'
  );
  if (body.status === 'CONFIRMED' && !alreadySentConfirmed) {
    confirmedEmailEvent = await sendOrderConfirmedEmail({
      ...existing,
      status: 'CONFIRMED',
    });
  }

  const updated = await repo.updateOrderStatus(id, body.status, {
    adminNotes: body.adminNotes,
    appendEmailEvent: confirmedEmailEvent,
  });

  return NextResponse.json({ order: updated });
}
