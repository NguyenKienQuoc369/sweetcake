import { NextRequest, NextResponse } from 'next/server';
import { getRepository } from '@/lib/db/repository';
import { reverseGeocodeVietnamOSM, validateDeliveryRouteOSM } from '@/lib/osmRouting';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      placeId?: string;
      latitude?: number;
      longitude?: number;
    };

    const repo = getRepository();
    const settings = await repo.getSettings();

    let targetPlaceId = body.placeId?.trim();

    // Support direct click/pin drop on the interactive OpenStreetMap
    if (
      !targetPlaceId &&
      typeof body.latitude === 'number' &&
      typeof body.longitude === 'number'
    ) {
      const reversed = await reverseGeocodeVietnamOSM(body.latitude, body.longitude);
      targetPlaceId = reversed.placeId;
    }

    if (!targetPlaceId) {
      return NextResponse.json(
        { error: 'Vui lòng chọn địa chỉ từ danh sách gợi ý hoặc chấm vị trí trên bản đồ.' },
        { status: 400 }
      );
    }

    const validation = await validateDeliveryRouteOSM({
      placeId: targetPlaceId,
      storeOriginAddress: settings.storeAddress,
      maxAllowedKm: settings.maxDeliveryDistanceKm,
    });

    return NextResponse.json({ validation });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Không thể tính khoảng cách giao hàng. Vui lòng thử lại.';
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
