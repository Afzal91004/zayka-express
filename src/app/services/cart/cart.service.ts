import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { Bill, Cart, CartLine } from 'src/app/models/cart.model';
import { Item, SelectedOption } from 'src/app/models/item.model';
import { Order } from 'src/app/models/order.model';
import { Restaurant } from 'src/app/models/restaurant.model';
import { buildLineId, calculateBill, couponIneligibility, unitPriceOf } from 'src/app/utils/bill';
import { ApiService } from '../api/api.service';
import { GlobalService } from '../global/global.service';
import { StorageService } from '../storage/storage.service';

const CART_KEY = 'cart';

export interface CouponResult {
  ok: boolean;
  message: string;
}

/**
 * Single source of truth for the cart. Components read `cart$` / `bill$` and
 * call the mutation methods; they never compute totals themselves.
 */
@Injectable({
  providedIn: 'root'
})
export class CartService {

  private readonly _cart = new BehaviorSubject<Cart | null>(null);
  private loaded = false;

  readonly cart$ = this._cart.asObservable();
  readonly bill$: Observable<Bill> = this.cart$.pipe(map(cart => calculateBill(cart, this.api.coupons)));
  readonly count$: Observable<number> = this.cart$.pipe(
    map(cart => (cart?.items || []).reduce((n, l) => n + l.quantity, 0)),
  );

  /** Backwards-compatible alias used by older code. */
  get cart() {
    return this.cart$;
  }

  get snapshot(): Cart | null {
    return this._cart.value;
  }

  constructor(
    private storage: StorageService,
    private global: GlobalService,
    private api: ApiService,
  ) { }

  /** Restore the cart from storage once per app session. */
  async load() {
    if (this.loaded) return;
    this.loaded = true;
    const stored = await this.storage.getJSON<Cart>(CART_KEY);
    if (stored?.items?.length && !this._cart.value) this._cart.next(stored);
  }

  /** Kept for existing callers. */
  getCartData() {
    return this.load();
  }

  quantityOf(itemId: string): number {
    return (this._cart.value?.items || [])
      .filter(l => l.itemId === itemId)
      .reduce((n, l) => n + l.quantity, 0);
  }

  linesFor(itemId: string): CartLine[] {
    return (this._cart.value?.items || []).filter(l => l.itemId === itemId);
  }

  /**
   * Add an item (with optional customisations). If the cart holds another
   * restaurant's food the user is asked before it is replaced.
   * Resolves false when the user cancels.
   */
  async add(restaurant: Restaurant, item: Item, selections: SelectedOption[] = [], quantity = 1): Promise<boolean> {
    const current = this._cart.value;
    if (current?.items?.length && current.restaurant?.uid !== restaurant.uid) {
      const replace = await this.global.confirm(
        'Replace cart items?',
        `Your cart has items from ${current.restaurant.name}. Start a new cart with ${restaurant.name}?`,
        'Replace',
      );
      if (!replace) return false;
      this.commit(null);
    }

    const cart: Cart = this._cart.value
      ? { ...this._cart.value, items: [...this._cart.value.items] }
      : { restaurant: this.slimRestaurant(restaurant), items: [] };

    const lineId = buildLineId(item.id, selections);
    const index = cart.items.findIndex(l => l.lineId === lineId);
    if (index > -1) {
      cart.items[index] = { ...cart.items[index], quantity: cart.items[index].quantity + quantity };
    } else {
      cart.items.push({
        lineId,
        itemId: item.id,
        name: item.name,
        cover: item.cover,
        veg: item.veg,
        basePrice: item.price,
        selections,
        unitPrice: unitPriceOf(item.price, selections),
        quantity,
      });
    }
    this.commit(cart);
    return true;
  }

  increment(lineId: string) {
    this.updateLine(lineId, l => ({ ...l, quantity: l.quantity + 1 }));
  }

  decrement(lineId: string) {
    this.updateLine(lineId, l => (l.quantity > 1 ? { ...l, quantity: l.quantity - 1 } : null));
  }

  remove(lineId: string) {
    this.updateLine(lineId, () => null);
  }

  /**
   * Decrement from a menu row. With several customised lines for one dish we
   * cannot know which to reduce, so the caller should send the user to the cart.
   */
  decrementItem(itemId: string): 'ok' | 'ambiguous' {
    const lines = this.linesFor(itemId);
    if (lines.length > 1) return 'ambiguous';
    if (lines.length === 1) this.decrement(lines[0].lineId);
    return 'ok';
  }

  setInstructions(instructions: string) {
    const cart = this._cart.value;
    if (!cart) return;
    this.commit({ ...cart, instructions });
  }

  applyCoupon(code: string): CouponResult {
    const cart = this._cart.value;
    const normalised = (code || '').trim().toUpperCase();
    const coupon = this.api.coupons.find(c => c.code === normalised);
    if (!cart) return { ok: false, message: 'Your cart is empty' };
    if (!coupon) return { ok: false, message: 'This code is not valid' };
    const itemTotal = cart.items.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
    const reason = couponIneligibility(coupon, cart, itemTotal);
    if (reason) return { ok: false, message: reason };
    this.commit({ ...cart, couponCode: coupon.code });
    return { ok: true, message: `${coupon.code} applied` };
  }

  removeCoupon() {
    const cart = this._cart.value;
    if (!cart) return;
    const { couponCode, ...rest } = cart;
    this.commit(rest);
  }

  clear() {
    this.commit(null);
  }

  /** Kept for existing callers. */
  clearCart() {
    this.clear();
  }

  /** Rebuild the cart from a past order. Resolves false if the user cancels. */
  async reorder(order: Order): Promise<boolean> {
    const current = this._cart.value;
    if (current?.items?.length) {
      const replace = await this.global.confirm(
        'Replace cart items?',
        'Reordering will replace the items currently in your cart.',
        'Replace',
      );
      if (!replace) return false;
    }
    this.commit({
      restaurant: this.slimRestaurant(order.restaurant),
      items: order.items.map(l => ({ ...l })),
    });
    return true;
  }

  private updateLine(lineId: string, fn: (line: CartLine) => CartLine | null) {
    const cart = this._cart.value;
    if (!cart) return;
    const items = cart.items
      .map(l => (l.lineId === lineId ? fn(l) : l))
      .filter((l): l is CartLine => !!l);
    this.commit(items.length ? { ...cart, items } : null);
  }

  private commit(cart: Cart | null) {
    this._cart.next(cart);
    if (cart) this.storage.setJSON(CART_KEY, cart);
    else this.storage.removeStorage(CART_KEY);
  }

  /** Store only what the cart and order screens need. */
  private slimRestaurant(r: Restaurant): Restaurant {
    const { offers, description, ...rest } = r;
    return rest;
  }
}
