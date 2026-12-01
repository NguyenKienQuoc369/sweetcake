import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedAdmin } from '@/lib/adminAuth';
import { getRepository } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: 'Mã truy cập Admin không chính xác.' }, { status: 401 });
  }

  const repo = getRepository();
  const [products, orders, settings] = await Promise.all([
    repo.getProducts(),
    repo.getOrders(),
    repo.getSettings(),
  ]);

  return NextResponse.json({
    products,
    orders,
    settings,
    diagnostics: {
      dbAdapter: repo.adapterName,
      mapProvider: 'OpenStreetMap + OSRM (Miễn phí, không cần API Key)',
      resendConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
    },
  });
}
