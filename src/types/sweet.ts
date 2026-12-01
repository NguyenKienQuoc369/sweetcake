export type ProductCustomizerType =
  | 'macaron-box'
  | 'macaron-mini'
  | 'bento-cake'
  | 'cannele'
  | 'standard';

export type ProductCategory = 'macaron' | 'bento' | 'cannele' | 'pastry';

export interface ProductFlavor {
  id: string;
  name: string;
  subtitle: string;
  shellColor: string;
  shellHighlight: string;
  shellShadow: string;
  fillingColor: string;
  textColor?: string;
  image?: string;
  available: boolean;
}

export interface BentoDesign {
  id: string;
  code: string;
  image: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  englishSubtitle: string;
  category: ProductCategory;
  customizerType: ProductCustomizerType;
  price: number; // in VND
  unitLabel: string;
  badge?: string;
  shortDescription: string;
  editorialDescription: string;
  storageGuide: string;
  primaryImage: string;
  galleryImages: string[];
  flavors?: ProductFlavor[];
  maxFlavors?: number;
  inStock: boolean;
  stockCount: number;
  featured: boolean;
  isBestSeller?: boolean;
}

export interface MacaronBoxAllocation {
  flavorId: string;
  flavorName: string;
  shellColor: string;
  fillingColor: string;
  count: number;
}

export interface MacaronMiniAllocation {
  flavorId: string;
  flavorName: string;
  shellColor: string;
  fillingColor: string;
  grams: number;
}

export type ItemCustomization =
  | {
      type: 'macaron-box';
      totalPieces: 6;
      allocations: MacaronBoxAllocation[];
    }
  | {
      type: 'macaron-mini';
      totalGrams: 150;
      allocations: MacaronMiniAllocation[];
    }
  | {
      type: 'bento-cake';
      mode: 'preset' | 'upload';
      presetDesignId?: string;
      presetDesignCode?: string;
      presetDesignName?: string;
      presetImage?: string;
      uploadedImageDataUrl?: string;
      uploadedFileName?: string;
      cakeMessage?: string;
      customerNotes?: string;
    }
  | {
      type: 'cannele';
      selectedFlavors: {
        flavorId: string;
        flavorName: string;
      }[];
    }
  | {
      type: 'standard';
      customerNotes?: string;
    };

export interface CartItem {
  cartItemId: string;
  productId: string;
  productSlug: string;
  productName: string;
  unitLabel: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  thumbnail: string;
  customization: ItemCustomization;
  addedAt: string;
}

export type OrderStatus = 'PROCESSING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export type FulfillmentMethod = 'DELIVERY' | 'PICKUP';

export interface ValidatedDeliveryDetails {
  formattedAddress: string;
  placeId: string;
  latitude: number;
  longitude: number;
  apartmentOrBuilding?: string;
  deliveryInstructions?: string;
  distanceMeters: number;
  distanceKm: number;
  durationText?: string;
  maxAllowedKmAtOrder: number;
  validatedAt: string;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  email: string;
  preferredDeliveryTime?: string;
  orderNote?: string;
}

export interface EmailEventRecord {
  kind: 'ORDER_RECEIPT' | 'ORDER_CONFIRMED';
  recipient: string;
  sentAt: string;
  transport: 'resend' | 'logged';
  subject: string;
}

export interface Order {
  id: string;
  status: OrderStatus;
  customer: CustomerDetails;
  fulfillmentMethod: FulfillmentMethod;
  deliveryDetails?: ValidatedDeliveryDetails;
  pickupStoreAddress?: string;
  items: CartItem[];
  totalQuantity: number;
  totalAmount: number;
  adminNotes?: string;
  emailEvents: EmailEventRecord[];
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
}

export interface StoreSettings {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  storeZalo?: string;
  storeFacebook?: string;
  storeInstagram?: string;
  storeEmail: string;
  maxDeliveryDistanceKm: number;
  enableStorePickup: boolean;
  openingHours: string;
  announcementBanner: string;
  updatedAt: string;
}
