import { NextResponse } from 'next/server';
import { getRepository } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  const repo = getRepository();
  const settings = await repo.getSettings();
  return NextResponse.json({
    storeName: settings.storeName,
    storeAddress: settings.storeAddress,
    storePhone: settings.storePhone,
    maxDeliveryDistanceKm: settings.maxDeliveryDistanceKm,
    enableStorePickup: settings.enableStorePickup,
    openingHours: settings.openingHours,
    mapProvider: 'openstreetmap-osrm',
  });
}
