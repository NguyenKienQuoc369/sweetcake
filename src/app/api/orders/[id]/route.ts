import { NextRequest, NextResponse } from 'next/server';
import { getRepository } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const repo = getRepository();
  const order = await repo.getOrderById(id);

  if (!order) {
    return NextResponse.json(
      { error: 'Không tìm thấy mã đơn hàng này.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ order });
}
