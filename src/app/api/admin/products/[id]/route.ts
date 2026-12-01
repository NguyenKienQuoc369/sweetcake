import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedAdmin } from '@/lib/adminAuth';
import { getRepository } from '@/lib/db/repository';
import { Product } from '@/types/sweet';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = (await request.json()) as Partial<Product>;

  const patch: Partial<Product> = {};
  if (typeof body.price === 'number' && body.price >= 0) {
    patch.price = Math.round(body.price);
  }
  if (typeof body.stockCount === 'number' && body.stockCount >= 0) {
    patch.stockCount = Math.floor(body.stockCount);
  }
  if (typeof body.inStock === 'boolean') {
    patch.inStock = body.inStock;
  }
  if (typeof body.shortDescription === 'string') {
    patch.shortDescription = body.shortDescription;
  }

  const repo = getRepository();
  const updated = await repo.updateProduct(id, patch);
  if (!updated) {
    return NextResponse.json({ error: 'Không tìm thấy sản phẩm.' }, { status: 404 });
  }

  return NextResponse.json({ product: updated });
}
