import type { Product } from '@/types/sweet';

export const SITE_URL = 'https://www.sweetcakehcm.io.vn';
export const SITE_NAME = 'SWEET CAKE';
export const SITE_DESCRIPTION =
  'SWEET CAKE — Tiệm bánh ngọt thủ công tại 58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng, TP.HCM. Chuyên Macaron ít ngọt hộp 6 cái, Macaron Mini 150g, bánh kem Bento Cake, Cannelé và Bánh Dứa nướng mới mỗi ngày.';

export const SEO_KEYWORDS = [
  'SWEET CAKE',
  'Sweet Cake HCM',
  'sweetcakehcm',
  'tiệm bánh sweet cake',
  'tiệm bánh ngọt tphcm',
  'macaron tphcm',
  'macaron ít ngọt sài gòn',
  'macaron hộp 6 cái',
  'macaron mini 150g',
  'bento cake tphcm',
  'bánh kem bento nhỏ xinh',
  'bánh kem bento quận 10',
  'bánh ngọt cư xá bắc hải',
  'bánh ngọt hòa hưng',
  'cannelé tphcm',
  'cannele sài gòn',
  'bánh dứa thủ công tphcm',
  '58 đồng nai cư xá bắc hải',
];

export function getBakeryJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: ['SWEET', 'Sweet Cake HCM', 'Tiệm bánh SWEET CAKE'],
        description: SITE_DESCRIPTION,
        inLanguage: 'vi-VN',
      },
      {
        '@type': 'Bakery',
        '@id': `${SITE_URL}/#bakery`,
        name: SITE_NAME,
        alternateName: ['SWEET', 'Sweet Cake HCM'],
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        image: [
          `${SITE_URL}/images/products/macaron-box-6.webp`,
          `${SITE_URL}/images/bento/bento-12.webp`,
          `${SITE_URL}/images/products/cannele.webp`,
        ],
        telephone: '+84355664768',
        priceRange: '12.000₫ - 90.000₫',
        servesCuisine: ['Pâtisserie', 'Macaron', 'Bento Cake', 'Cannelé', 'Bakery'],
        address: {
          '@type': 'PostalAddress',
          streetAddress: '58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng',
          addressLocality: 'Thành phố Hồ Chí Minh',
          postalCode: '700000',
          addressCountry: 'VN',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 10.77996,
          longitude: 106.66206,
        },
        hasMap:
          'https://www.google.com/maps/search/?api=1&query=58%20%C4%90.%20%C4%90%E1%BB%93ng%20Nai%2C%20C%C6%B0%20x%C3%A1%20B%E1%BA%AFc%20H%E1%BA%A3i%2C%20H%C3%B2a%20H%C6%B0ng%2C%20H%E1%BB%93%20Ch%C3%AD%20Minh%20700000%2C%20Vi%E1%BB%87t%20Nam',
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday',
            ],
            opens: '08:30',
            closes: '21:00',
          },
        ],
        sameAs: [
          'https://www.facebook.com/profile.php?id=61596700867664',
          'https://zalo.me/0355664768',
        ],
      },
    ],
  };
}

export function getProductJsonLd(product: Product) {
  const cleanName = product.name.replace(/\u00A0/g, ' ');
  const productUrl = `${SITE_URL}/products/${product.slug}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'SWEET CAKE',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Menu bánh',
            item: `${SITE_URL}/shop`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: cleanName,
            item: productUrl,
          },
        ],
      },
      {
        '@type': 'Product',
        name: `${cleanName} — SWEET CAKE`,
        description: product.editorialDescription.replace(/\u00A0/g, ' '),
        image: product.galleryImages.map((img) => `${SITE_URL}${img}`),
        brand: {
          '@type': 'Brand',
          name: SITE_NAME,
        },
        offers: {
          '@type': 'Offer',
          url: productUrl,
          priceCurrency: 'VND',
          price: product.price,
          availability: product.inStock
            ? 'https://schema.org/InStoreOnly'
            : 'https://schema.org/OutOfStock',
          seller: {
            '@type': 'Bakery',
            name: SITE_NAME,
          },
        },
      },
    ],
  };
}
