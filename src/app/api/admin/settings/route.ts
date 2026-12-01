import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedAdmin } from '@/lib/adminAuth';
import { getRepository } from '@/lib/db/repository';
import { StoreSettings } from '@/types/sweet';

export async function PATCH(request: NextRequest) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json()) as Partial<StoreSettings>;
  const patch: Partial<StoreSettings> = {};

  if (
    typeof body.maxDeliveryDistanceKm === 'number' &&
    body.maxDeliveryDistanceKm > 0 &&
    body.maxDeliveryDistanceKm <= 200
  ) {
    patch.maxDeliveryDistanceKm = Number(body.maxDeliveryDistanceKm.toFixed(1));
  }
  if (typeof body.enableStorePickup === 'boolean') {
    patch.enableStorePickup = body.enableStorePickup;
  }
  if (typeof body.storeAddress === 'string' && body.storeAddress.trim()) {
    patch.storeAddress = body.storeAddress.trim();
  }
  if (typeof body.storePhone === 'string' && body.storePhone.trim()) {
    patch.storePhone = body.storePhone.trim();
  }
  if (typeof body.openingHours === 'string' && body.openingHours.trim()) {
    patch.openingHours = body.openingHours.trim();
  }

  const repo = getRepository();
  const settings = await repo.updateSettings(patch);
  return NextResponse.json({ settings });
}
