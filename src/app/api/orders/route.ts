import { NextRequest, NextResponse } from 'next/server';
import { getRepository } from '@/lib/db/repository';
import { validateDeliveryRouteOSM } from '@/lib/osmRouting';
import { sendOrderReceiptEmail } from '@/lib/email';
import { generateOrderId } from '@/lib/format';
import {
  CartItem,
  CustomerDetails,
  FulfillmentMethod,
  Order,
  ValidatedDeliveryDetails,
} from '@/types/sweet';

interface CreateOrderRequestBody {
  customer?: CustomerDetails;
  fulfillmentMethod?: FulfillmentMethod;
  deliveryInput?: {
    placeId?: string;
    apartmentOrBuilding?: string;
    deliveryInstructions?: string;
  };
  items?: CartItem[];
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateOrderRequestBody;
    const customer = body.customer;
    const fulfillmentMethod = body.fulfillmentMethod;
    const items = body.items;

    if (!customer?.fullName?.trim() || !customer?.phone?.trim() || !customer?.email?.trim()) {
      return NextResponse.json(
        { error: 'Vui lòng điền đầy đủ Họ tên, Số điện thoại và Email nhận xác nhận đơn hàng.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Giỏ bánh của bạn đang trống.' },
        { status: 400 }
      );
    }

    if (fulfillmentMethod !== 'DELIVERY' && fulfillmentMethod !== 'PICKUP') {
      return NextResponse.json(
        { error: 'Vui lòng chọn hình thức Nhận bánh (Giao tận nơi hoặc Nhận tại tiệm).' },
        { status: 400 }
      );
    }

    const repo = getRepository();
    const settings = await repo.getSettings();

    if (fulfillmentMethod === 'PICKUP' && !settings.enableStorePickup) {
      return NextResponse.json(
        { error: 'Hiện tại tiệm đang tạm ngưng nhận khách lấy trực tiếp tại cửa hàng.' },
        { status: 400 }
      );
    }

    let validatedDelivery: ValidatedDeliveryDetails | undefined;

    // Server-side enforcement of OpenStreetMap + OSRM driving distance validation
    if (fulfillmentMethod === 'DELIVERY') {
      const placeId = body.deliveryInput?.placeId?.trim();
      if (!placeId) {
        return NextResponse.json(
          {
            error:
              'Vui lòng chọn địa chỉ từ gợi ý bản đồ để hệ thống kiểm tra khoảng cách giao hàng.',
          },
          { status: 400 }
        );
      }

      let routeCheck;
      try {
        routeCheck = await validateDeliveryRouteOSM({
          placeId,
          storeOriginAddress: settings.storeAddress,
          maxAllowedKm: settings.maxDeliveryDistanceKm,
        });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể xác thực khoảng cách giao hàng.';
        return NextResponse.json({ error: msg }, { status: 422 });
      }

      if (!routeCheck.eligible) {
        return NextResponse.json(
          {
            error:
              routeCheck.reason ||
              `Địa chỉ vượt quá phạm vi giao hàng tối đa ${settings.maxDeliveryDistanceKm} km của tiệm.`,
          },
          { status: 422 }
        );
      }

      validatedDelivery = {
        formattedAddress: routeCheck.formattedAddress,
        placeId: routeCheck.placeId,
        latitude: routeCheck.latitude,
        longitude: routeCheck.longitude,
        apartmentOrBuilding: body.deliveryInput?.apartmentOrBuilding?.trim() || undefined,
        deliveryInstructions: body.deliveryInput?.deliveryInstructions?.trim() || undefined,
        distanceMeters: routeCheck.distanceMeters,
        distanceKm: routeCheck.distanceKm,
        durationText: routeCheck.durationText,
        maxAllowedKmAtOrder: settings.maxDeliveryDistanceKm,
        validatedAt: new Date().toISOString(),
      };
    }

    // Recompute authoritative totals from catalog prices
    const catalogProducts = await repo.getProducts();
    const sanitizedItems: CartItem[] = items.map((item) => {
      const dbProd = catalogProducts.find((p) => p.id === item.productId);
      const unitPrice = dbProd ? dbProd.price : item.unitPrice;
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      return {
        ...item,
        unitPrice,
        quantity: qty,
        subtotal: unitPrice * qty,
      };
    });

    const totalQuantity = sanitizedItems.reduce((s, it) => s + it.quantity, 0);
    const totalAmount = sanitizedItems.reduce((s, it) => s + it.subtotal, 0);
    const nowIso = new Date().toISOString();

    const newOrder: Order = {
      id: generateOrderId(),
      status: 'PROCESSING', // Exact Spec: Initial status PROCESSING, NO payment status
      customer: {
        fullName: customer.fullName.trim(),
        phone: customer.phone.trim(),
        email: customer.email.trim(),
        preferredDeliveryTime: customer.preferredDeliveryTime?.trim() || undefined,
        orderNote: customer.orderNote?.trim() || undefined,
      },
      fulfillmentMethod,
      deliveryDetails: validatedDelivery,
      pickupStoreAddress:
        fulfillmentMethod === 'PICKUP' ? settings.storeAddress : undefined,
      items: sanitizedItems,
      totalQuantity,
      totalAmount,
      emailEvents: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    // Send Order Receipt Email
    const receiptEvent = await sendOrderReceiptEmail(newOrder);
    newOrder.emailEvents.push(receiptEvent);

    await repo.createOrder(newOrder);

    return NextResponse.json({ order: newOrder }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Đã xảy ra lỗi khi khởi tạo đơn hàng. Vui lòng thử lại nhé!' },
      { status: 500 }
    );
  }
}
