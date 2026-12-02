import { Cart, CartLine } from '../models/cart.model';
import { SelectedOption } from '../models/item.model';
import { Order, OrderStatus } from '../models/order.model';
import { buildLineId, calculateBill, unitPriceOf } from '../utils/bill';
import { COUPONS, ITEMS, RESTAURANTS, SEED_ADDRESSES, SEED_USER } from './mock-data';

function line(itemId: string, quantity: number, selections: SelectedOption[] = []): CartLine {
  const item = ITEMS.find(i => i.id === itemId);
  return {
    lineId: buildLineId(item.id, selections),
    itemId: item.id,
    name: item.name,
    cover: item.cover,
    veg: item.veg,
    basePrice: item.price,
    selections,
    unitPrice: unitPriceOf(item.price, selections),
    quantity,
  };
}

function daysAgo(days: number, hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function order(id: string, restaurantId: string, items: CartLine[], createdAt: string,
               status: OrderStatus, couponCode?: string): Order {
  const restaurant = RESTAURANTS.find(r => r.uid === restaurantId);
  const cart: Cart = { restaurant, items, couponCode };
  return {
    id,
    restaurant,
    items,
    bill: calculateBill(cart, COUPONS),
    address: SEED_ADDRESSES[0],
    paymentMethod: 'cod',
    status,
    createdAt,
    estimatedMinutes: restaurant.delivery_time + 5,
    contact: { name: SEED_USER.name, phone: SEED_USER.phone },
  };
}

/** Sample order history, dated relative to today so it always looks current. */
export function buildSeedOrders(): Order[] {
  return [
    order('ZX48213', 'r-forno', [
      line('for-1', 1, [
        { groupId: 'size', groupName: 'Size', optionId: 'med', name: 'Medium · 10"', price: 120 },
        { groupId: 'crust', groupName: 'Crust', optionId: 'classic', name: 'Classic hand-tossed', price: 0 },
        { groupId: 'toppings', groupName: 'Extra toppings', optionId: 'cheese', name: 'Extra mozzarella', price: 49 },
      ]),
      line('for-4', 1),
    ], daysAgo(2, 20, 14), 'delivered', 'WELCOME50'),
    order('ZX47790', 'r-dum', [
      line('dum-1', 2, [
        { groupId: 'portion', groupName: 'Portion', optionId: 'full', name: 'Full (serves 2)', price: 140 },
      ]),
      line('dum-7', 4),
    ], daysAgo(6, 13, 32), 'delivered'),
    order('ZX46102', 'r-chaat', [
      line('cha-1', 2),
      line('cha-6', 2),
    ], daysAgo(11, 17, 5), 'cancelled'),
  ];
}
