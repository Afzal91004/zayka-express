import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { buildSeedOrders } from 'src/app/data/seed-orders';
import { Address } from 'src/app/models/address.model';
import { Bill, Cart } from 'src/app/models/cart.model';
import { Order, PaymentMethod, TrackingState } from 'src/app/models/order.model';
import { getTrackingState } from 'src/app/utils/tracking';
import { StorageService } from '../storage/storage.service';

const ORDERS_KEY = 'orders';

export interface PlaceOrderInput {
  cart: Cart;
  bill: Bill;
  address: Address;
  paymentMethod: PaymentMethod;
  contact: { name: string; phone: string };
}

/**
 * Order history and placement. Orders are stored on the device only; a backend
 * order API should replace `placeOrder` and status tracking.
 */
@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private readonly _orders = new BehaviorSubject<Order[]>([]);
  private loading: Promise<void> | null = null;

  readonly orders$ = this._orders.asObservable();

  /** Backwards-compatible alias. */
  get orders() {
    return this.orders$;
  }

  constructor(private storage: StorageService) { }

  load(): Promise<void> {
    if (!this.loading) {
      this.loading = (async () => {
        const stored = await this.storage.getJSON<Order[]>(ORDERS_KEY);
        const orders = Array.isArray(stored) && stored.length && stored[0]?.bill
          ? stored
          : buildSeedOrders();
        this._orders.next(this.sort(orders));
        if (!stored) this.persist();
      })();
    }
    return this.loading;
  }

  /** Kept for existing callers. */
  getOrders() {
    return this.load();
  }

  async getOrder(id: string): Promise<Order | undefined> {
    await this.load();
    return this._orders.value.find(o => o.id === id);
  }

  async placeOrder(input: PlaceOrderInput): Promise<Order> {
    await this.load();
    const order: Order = {
      id: this.newId(),
      restaurant: input.cart.restaurant,
      items: input.cart.items,
      bill: input.bill,
      address: input.address,
      paymentMethod: input.paymentMethod,
      status: 'placed',
      createdAt: new Date().toISOString(),
      estimatedMinutes: (input.cart.restaurant?.delivery_time || 30) + 5,
      instructions: input.cart.instructions,
      contact: input.contact,
    };
    this._orders.next(this.sort([order, ...this._orders.value]));
    this.persist();
    return order;
  }

  tracking(order: Order, now = new Date()): TrackingState {
    return getTrackingState(order, now);
  }

  reset() {
    this.loading = null;
    this._orders.next([]);
  }

  private newId() {
    const existing = new Set(this._orders.value.map(o => o.id));
    let id: string;
    do {
      id = 'ZX' + Math.floor(10000 + Math.random() * 90000);
    } while (existing.has(id));
    return id;
  }

  private sort(orders: Order[]) {
    return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  private persist() {
    this.storage.setJSON(ORDERS_KEY, this._orders.value);
  }
}
