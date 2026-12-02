import { SelectedOption } from './item.model';
import { Restaurant } from './restaurant.model';

/** One line in the cart: an item plus a specific set of customisations. */
export interface CartLine {
  /** Stable key: item id + chosen option ids. Same configuration => same line. */
  lineId: string;
  itemId: string;
  name: string;
  cover?: string;
  veg: boolean;
  basePrice: number;
  selections: SelectedOption[];
  /** basePrice + sum of selection prices. */
  unitPrice: number;
  quantity: number;
}

export interface Cart {
  restaurant: Restaurant;
  items: CartLine[];
  instructions?: string;
  couponCode?: string;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'flat' | 'free_delivery';
  /** Percent (for 'percent') or rupees (for 'flat'). */
  value: number;
  maxDiscount?: number;
  minOrder: number;
  /** Restrict to one restaurant. */
  restaurantId?: string;
}

export interface Bill {
  itemCount: number;
  itemTotal: number;
  deliveryFee: number;
  deliveryDiscount: number;
  packagingFee: number;
  taxes: number;
  /** Coupon discount on food. */
  discount: number;
  total: number;
  /** discount + deliveryDiscount. */
  savings: number;
  couponCode?: string;
  /** Set when a coupon is attached but no longer eligible. */
  couponError?: string;
  /** Set when the restaurant minimum order is not met. */
  minOrderShortfall?: number;
}
