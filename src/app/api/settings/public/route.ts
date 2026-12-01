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
    storeZalo: settings.storeZalo || `https://zalo.me/${settings.storePhone.replace(/\s+/g, '')}`,
    storeFacebook:
      settings.storeFacebook || 'https://www.facebook.com/profile.php?id=61596700867664',
    storeInstagram: settings.storeInstagram || '',
    maxDeliveryDistanceKm: settings.maxDeliveryDistanceKm,
    enableStorePickup: settings.enableStorePickup,
    openingHours: settings.openingHours,
    mapProvider: 'openstreetmap-osrm',
  });
}
