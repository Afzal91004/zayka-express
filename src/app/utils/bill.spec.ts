import { COUPONS, RESTAURANTS } from '../data/mock-data';
import { Cart, CartLine } from '../models/cart.model';
import { buildLineId, calculateBill, deliveryFeeFor } from './bill';

const forno = RESTAURANTS.find(r => r.uid === 'r-forno');
const stack = RESTAURANTS.find(r => r.uid === 'r-stack');

function line(id: string, unitPrice: number, quantity: number): CartLine {
  return { lineId: id, itemId: id, name: id, veg: true, basePrice: unitPrice, selections: [], unitPrice, quantity };
}

describe('calculateBill', () => {
  it('returns an empty bill for an empty cart', () => {
    expect(calculateBill(null).total).toBe(0);
  });

  it('adds delivery, packaging and 5% GST', () => {
    // Margherita medium + mozzarella (₹498) x2 and Caprese (₹249) at Forno (3.6 km)
    const cart: Cart = { restaurant: forno, items: [line('pizza', 498, 2), line('salad', 249, 1)] };
    const bill = calculateBill(cart, COUPONS);
    expect(bill.itemTotal).toBe(1245);
    expect(bill.deliveryFee).toBe(47);
    expect(bill.packagingFee).toBe(15);
    expect(bill.taxes).toBe(62.25);
    expect(bill.total).toBe(1369.25);
  });

  it('caps a percentage coupon and taxes the discounted amount', () => {
    const cart: Cart = { restaurant: forno, items: [line('pizza', 498, 2), line('salad', 249, 1)], couponCode: 'WELCOME50' };
    const bill = calculateBill(cart, COUPONS);
    expect(bill.discount).toBe(100);
    expect(bill.taxes).toBe(57.25);
    expect(bill.total).toBe(1264.25);
    expect(bill.savings).toBe(100);
  });

  it('waives delivery with FREEDEL', () => {
    const cart: Cart = { restaurant: forno, items: [line('pizza', 400, 1)], couponCode: 'FREEDEL' };
    const bill = calculateBill(cart, COUPONS);
    expect(bill.deliveryDiscount).toBe(bill.deliveryFee);
    expect(bill.couponError).toBeUndefined();
  });

  it('rejects a coupon below its minimum order', () => {
    const cart: Cart = { restaurant: forno, items: [line('salad', 100, 1)], couponCode: 'FEAST120' };
    const bill = calculateBill(cart, COUPONS);
    expect(bill.discount).toBe(0);
    expect(bill.couponError).toContain('more');
  });

  it('rejects a restaurant-only coupon elsewhere', () => {
    const cart: Cart = { restaurant: forno, items: [line('pizza', 500, 1)], couponCode: 'STACK20' };
    expect(calculateBill(cart, COUPONS).couponError).toBe('Not valid for this restaurant');
    const own: Cart = { restaurant: stack, items: [line('burger', 500, 1)], couponCode: 'STACK20' };
    expect(calculateBill(own, COUPONS).discount).toBe(80);
  });

  it('caps packaging at ₹30 and flags a minimum-order shortfall', () => {
    const many: Cart = { restaurant: forno, items: [line('x', 50, 10)] };
    expect(calculateBill(many).packagingFee).toBe(30);
    const small: Cart = { restaurant: forno, items: [line('x', 100, 1)] };
    expect(calculateBill(small).minOrderShortfall).toBe(99);
  });
});

describe('bill helpers', () => {
  it('builds the same line id regardless of option order', () => {
    const a = buildLineId('i', [
      { groupId: 'g', groupName: 'G', optionId: 'b', name: 'B', price: 0 },
      { groupId: 'g', groupName: 'G', optionId: 'a', name: 'A', price: 0 },
    ]);
    const b = buildLineId('i', [
      { groupId: 'g', groupName: 'G', optionId: 'a', name: 'A', price: 0 },
      { groupId: 'g', groupName: 'G', optionId: 'b', name: 'B', price: 0 },
    ]);
    expect(a).toBe(b);
  });

  it('scales delivery with distance', () => {
    expect(deliveryFeeFor(1)).toBeLessThan(deliveryFeeFor(5));
  });
});
