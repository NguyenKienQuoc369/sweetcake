import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Địa chỉ & Liên hệ',
  description:
    'Địa chỉ tiệm bánh SWEET CAKE tại 58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng, TP.HCM. Mở cửa 08:30 – 21:00 mỗi ngày. Liên hệ Facebook, Zalo hoặc gọi 035 566 4768.',
  alternates: {
    canonical: '/lien-he',
  },
  openGraph: {
    title: 'SWEET CAKE — Địa chỉ 58 Đ. Đồng Nai, Hòa Hưng & Liên hệ tiệm',
    description:
      'Xem bản đồ đường đi đến tiệm bánh SWEET CAKE tại Cư xá Bắc Hải, Hòa Hưng, TP.HCM và nhắn tin qua Facebook / Zalo 035 566 4768.',
    url: '/lien-he',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
