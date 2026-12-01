import { PAYMENT_POLICY_MESSAGE } from '@/data/catalog';
import { formatVND, getGoogleMapsUrl } from '@/lib/format';
import { EmailEventRecord, ItemCustomization, Order } from '@/types/sweet';

function describeCustomizationText(c: ItemCustomization): string {
  if (c.type === 'macaron-box') {
    return (
      'Hộp 6 bánh: ' +
      c.allocations.map((a) => `${a.flavorName} (${a.count} cái)`).join(', ')
    );
  }
  if (c.type === 'macaron-mini') {
    return (
      'Hộp 150g: ' +
      c.allocations.map((a) => `${a.flavorName} (${a.grams}g)`).join(', ')
    );
  }
  if (c.type === 'bento-cake') {
    const base =
      c.mode === 'preset'
        ? `Mẫu có sẵn: ${c.presetDesignCode} - ${c.presetDesignName}`
        : `Ảnh mẫu riêng đính kèm (${c.uploadedFileName || 'reference.jpg'})`;
    const msg = c.cakeMessage ? ` | Chữ trên bánh: "${c.cakeMessage}"` : '';
    const note = c.customerNotes ? ` | Ghi chú: ${c.customerNotes}` : '';
    return base + msg + note;
  }
  if (c.type === 'cannele') {
    return 'Vị đã chọn: ' + c.selectedFlavors.map((f) => f.flavorName).join(' + ');
  }
  return c.customerNotes ? `Ghi chú: ${c.customerNotes}` : 'Tiêu chuẩn';
}

function renderOrderItemsHtml(order: Order): string {
  return order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #E5DFD3;">
          <strong style="color:#171717;font-size:15px;">${item.productName}</strong>
          <div style="color:#684638;font-size:13px;margin-top:3px;">${describeCustomizationText(
            item.customization
          )}</div>
        </td>
        <td style="padding:12px 8px;border-bottom:1px solid #E5DFD3;text-align:center;font-weight:600;">
          x${item.quantity}
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #E5DFD3;text-align:right;font-weight:700;">
          ${formatVND(item.subtotal)}
        </td>
      </tr>`
    )
    .join('');
}

async function dispatchHtmlEmail({
  to,
  subject,
  html,
  kind,
}: {
  to: string;
  subject: string;
  html: string;
  kind: EmailEventRecord['kind'];
}): Promise<EmailEventRecord> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM || 'SWEET Patisserie <onboarding@resend.dev>';
  const sentAt = new Date().toISOString();

  if (resendKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject,
          html,
        }),
      });
      if (res.ok) {
        return { kind, recipient: to, sentAt, transport: 'resend', subject };
      }
    } catch {
      // Fall through to structured log event so order processing never crashes
    }
  }

  console.info(`[SWEET EMAIL - ${kind}] To: ${to} | Subject: ${subject}`);
  return { kind, recipient: to, sentAt, transport: 'logged', subject };
}

/**
 * Sends Order Receipt Email right after submitting an order (initial status: PROCESSING).
 */
export async function sendOrderReceiptEmail(order: Order): Promise<EmailEventRecord> {
  const subject = `[SWEET] Đã tiếp nhận đơn bánh #${order.id} — Chờ điện thoại xác nhận`;
  const fulfillmentHtml =
    order.fulfillmentMethod === 'DELIVERY' && order.deliveryDetails
      ? `<p style="margin:6px 0;"><strong>Hình thức:</strong> Giao bánh tận nơi (${order.deliveryDetails.distanceKm} km từ tiệm)</p>
         <p style="margin:6px 0;"><strong>Địa chỉ:</strong> ${order.deliveryDetails.formattedAddress}</p>
         ${
           order.deliveryDetails.apartmentOrBuilding
             ? `<p style="margin:6px 0;"><strong>Tòa nhà / Số phòng:</strong> ${order.deliveryDetails.apartmentOrBuilding}</p>`
             : ''
         }`
      : `<p style="margin:6px 0;"><strong>Hình thức:</strong> Nhận bánh trực tiếp tại tiệm (<a href="${getGoogleMapsUrl(
          order.pickupStoreAddress
        )}" target="_blank" rel="noopener noreferrer" style="color:#684638;">${
          order.pickupStoreAddress
        }</a>)</p>`;

  const html = `
    <div style="font-family:'DM Sans',Arial,sans-serif;background:#F8F5EF;padding:32px 16px;color:#171717;">
      <div style="max-width:580px;margin:0 auto;background:#FDFBF7;border:1.5px solid #171717;border-radius:20px;padding:28px;">
        <div style="font-size:12px;letter-spacing:0.15em;color:#684638;font-weight:700;">SWEET · SINCE 2026</div>
        <h1 style="font-family:Georgia,serif;font-size:26px;margin:8px 0 12px;">Cảm ơn ${order.customer.fullName} đã đặt bánh tại SWEET!</h1>
        <p style="font-size:15px;line-height:1.6;color:#4A4743;">
          Đơn hàng <strong>#${order.id}</strong> của bạn đã được ghi nhận ở trạng thái <strong>PROCESSING (Đang xử lý)</strong>.
          Tiệm sẽ sớm liên hệ qua số điện thoại <strong>${order.customer.phone}</strong> để xác nhận chi tiết đơn bánh cùng bạn.
        </p>

        <div style="margin:18px 0;padding:14px 16px;background:#F6E2E6;border-radius:12px;border:1px solid #171717;font-size:14px;line-height:1.5;">
          <strong>Chính sách thanh toán:</strong><br/>
          ${PAYMENT_POLICY_MESSAGE}
        </div>

        <h3 style="font-size:15px;text-transform:uppercase;letter-spacing:0.06em;margin-top:22px;">Chi tiết đơn bánh #${order.id}</h3>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tbody>
            ${renderOrderItemsHtml(order)}
          </tbody>
        </table>

        <div style="text-align:right;margin-top:16px;font-size:18px;font-weight:700;">
          Tổng cộng: ${formatVND(order.totalAmount)}
        </div>

        <div style="margin-top:20px;padding-top:16px;border-top:1px solid #E5DFD3;font-size:14px;color:#4A4743;">
          ${fulfillmentHtml}
        </div>
      </div>
    </div>
  `;

  return dispatchHtmlEmail({
    to: order.customer.email,
    subject,
    html,
    kind: 'ORDER_RECEIPT',
  });
}

/**
 * Sends Order Confirmed Email when shop administrator updates status to CONFIRMED after phone verification.
 * Note: CONFIRMED means the shop confirmed the order — NOT payment completed.
 */
export async function sendOrderConfirmedEmail(order: Order): Promise<EmailEventRecord> {
  const subject = `[SWEET] Đơn bánh #${order.id} đã được XÁC NHẬN (CONFIRMED) 🌼`;
  const html = `
    <div style="font-family:'DM Sans',Arial,sans-serif;background:#F8F5EF;padding:32px 16px;color:#171717;">
      <div style="max-width:580px;margin:0 auto;background:#FDFBF7;border:1.5px solid #171717;border-radius:20px;padding:28px;">
        <div style="font-size:12px;letter-spacing:0.15em;color:#684638;font-weight:700;">SWEET · ORDER CONFIRMED</div>
        <h1 style="font-family:Georgia,serif;font-size:26px;margin:8px 0 12px;">Đơn bánh #${order.id} đã được tiệm xác nhận!</h1>
        <p style="font-size:15px;line-height:1.6;color:#4A4743;">
          Xin chào <strong>${order.customer.fullName}</strong>, bếp bánh SWEET đã xác nhận đơn hàng của bạn sau cuộc gọi trao đổi và đang bắt đầu chuẩn bị những mẻ bánh tươi ngon nhất.
        </p>

        <div style="margin:18px 0;padding:14px 16px;background:#FAF0C6;border-radius:12px;border:1px solid #171717;font-size:14px;line-height:1.5;">
          <strong>Lưu ý thanh toán:</strong> Trạng thái <strong>CONFIRMED</strong> có nghĩa là tiệm đã xác nhận thực hiện đơn bánh.
          Bạn sẽ thanh toán trực tiếp <strong>${formatVND(order.totalAmount)}</strong> khi nhận bánh nhé!
        </div>

        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tbody>
            ${renderOrderItemsHtml(order)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  return dispatchHtmlEmail({
    to: order.customer.email,
    subject,
    html,
    kind: 'ORDER_CONFIRMED',
  });
}
