import { NextRequest, NextResponse } from 'next/server';
import { searchVietnamAddressesOSM } from '@/lib/osmRouting';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      input?: string;
    };

    const result = await searchVietnamAddressesOSM(body.input || '');

    if (result.error) {
      return NextResponse.json(
        {
          suggestions: [],
          error: result.error,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      suggestions: result.suggestions,
    });
  } catch {
    return NextResponse.json(
      {
        suggestions: [],
        error: 'Lỗi máy chủ khi tìm kiếm địa chỉ.',
      },
      { status: 500 }
    );
  }
}
