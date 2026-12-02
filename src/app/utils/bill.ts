import { Bill, Cart, CartLine, Coupon } from '../models/cart.model';
import { SelectedOption } from '../models/item.model';

/**
 * Pricing rules for the mock frontend. A backend should become the source of
 * truth for these numbers; keep the shape of `Bill` when wiring it up.
 */
export const PRICING = {
  /** Delivery fee = base + perKm * distance, rounded. */
  deliveryBase: 25,
  deliveryPerKm: 6,
  packagingPerItem: 5,
  packagingMax: 30,
  /** GST on food (after coupon discount). */
  taxRate: 0.05,
};

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function buildLineId(itemId: string, selections: SelectedOption[]): string {
  const ids = selections.map(s => s.optionId).sort().join('+');
  return ids ? `${itemId}|${ids}` : itemId;
}

export function unitPriceOf(basePrice: number, selections: SelectedOption[]): number {
  return round2(basePrice + selections.reduce((sum, s) => sum + s.price, 0));
}

export function lineTotal(line: CartLine): number {
  return round2(line.unitPrice * line.quantity);
}

export function deliveryFeeFor(distanceKm = 3): number {
  return Math.round(PRICING.deliveryBase + PRICING.deliveryPerKm * distanceKm);
}

/** Returns null when the coupon can be applied, otherwise the reason it cannot. */
export function couponIneligibility(coupon: Coupon, cart: Cart, itemTotal: number): string | null {
  if (coupon.restaurantId && coupon.restaurantId !== cart.restaurant?.uid) {
    return 'Not valid for this restaurant';
  }
  if (itemTotal < coupon.minOrder) {
    return `Add items worth ₹${Math.ceil(coupon.minOrder - itemTotal)} more to use this code`;
  }
  return null;
}

export function calculateBill(cart: Cart | null, coupons: Coupon[] = []): Bill {
  const empty: Bill = {
    itemCount: 0, itemTotal: 0, deliveryFee: 0, deliveryDiscount: 0,
    packagingFee: 0, taxes: 0, discount: 0, total: 0, savings: 0,
  };
  if (!cart?.items?.length) return empty;

  const itemCount = cart.items.reduce((n, l) => n + l.quantity, 0);
  const itemTotal = round2(cart.items.reduce((sum, l) => sum + lineTotal(l), 0));
  const deliveryFee = deliveryFeeFor(cart.restaurant?.distance);
  const packagingFee = Math.min(itemCount * PRICING.packagingPerItem, PRICING.packagingMax);

  let discount = 0;
  let deliveryDiscount = 0;
  let couponError: string | undefined;

  const coupon = cart.couponCode
    ? coupons.find(c => c.code === cart.couponCode)
    : undefined;

  if (coupon) {
    const reason = couponIneligibility(coupon, cart, itemTotal);
    if (reason) {
      couponError = reason;
    } else if (coupon.type === 'percent') {
      discount = itemTotal * (coupon.value / 100);
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    } else if (coupon.type === 'flat') {
      discount = Math.min(coupon.value, itemTotal);
    } else if (coupon.type === 'free_delivery') {
      deliveryDiscount = deliveryFee;
    }
  }

  discount = round2(discount);
  const taxes = round2((itemTotal - discount) * PRICING.taxRate);
  const total = round2(itemTotal - discount + deliveryFee - deliveryDiscount + packagingFee + taxes);
  const minOrder = cart.restaurant?.minOrder || 0;

  return {
    itemCount,
    itemTotal,
    deliveryFee,
    deliveryDiscount,
    packagingFee,
    taxes,
    discount,
    total,
    savings: round2(discount + deliveryDiscount),
    couponCode: coupon && !couponError ? coupon.code : undefined,
    couponError,
    minOrderShortfall: itemTotal < minOrder ? round2(minOrder - itemTotal) : undefined,
  };
}
