import { Injectable } from '@angular/core';
import {
  COUPONS, CATEGORIES, CUISINES, ITEMS, OFFERS, POPULAR_SEARCHES, RESTAURANTS,
} from 'src/app/data/mock-data';
import { Coupon } from 'src/app/models/cart.model';
import { Category } from 'src/app/models/category.model';
import { Item } from 'src/app/models/item.model';
import { Restaurant } from 'src/app/models/restaurant.model';
import { Cuisine, Offer } from 'src/app/models/user.model';

export interface Menu {
  categories: Category[];
  items: Item[];
}

export interface DishResult {
  item: Item;
  restaurant: Restaurant;
  /** Menu category name, e.g. "Wood-fired Pizzas" (used by search). */
  category?: string;
}

/** Simulated network latency so loading states are exercised during development. */
const LATENCY_MS = 450;
const delay = <T>(value: T, ms = LATENCY_MS) =>
  new Promise<T>(resolve => setTimeout(
    () => resolve(value === undefined ? value : JSON.parse(JSON.stringify(value))), ms));

/**
 * Data access layer. Every method is async and returns plain models, so it can
 * be swapped for HttpClient calls to a real backend without UI changes.
 */
@Injectable({
  providedIn: 'root'
})
export class ApiService {

  getRestaurants(): Promise<Restaurant[]> {
    return delay(RESTAURANTS);
  }

  async getRestaurant(id: string): Promise<Restaurant | undefined> {
    return delay(RESTAURANTS.find(r => r.uid === id));
  }

  getMenu(restaurantId: string): Promise<Menu> {
    return delay({
      categories: CATEGORIES.filter(c => c.uid === restaurantId),
      items: ITEMS.filter(i => i.uid === restaurantId && i.status),
    });
  }

  getBestSellers(): Promise<DishResult[]> {
    const dishes = ITEMS
      .filter(i => i.bestseller && i.cover)
      .map(item => ({ item, restaurant: RESTAURANTS.find(r => r.uid === item.uid) }));
    return delay(dishes);
  }

  /** All dishes with their restaurant, used by local search. */
  getAllDishes(): Promise<DishResult[]> {
    return delay(ITEMS.map(item => ({
      item,
      restaurant: RESTAURANTS.find(r => r.uid === item.uid),
      category: CATEGORIES.find(c => c.id === item.category_id)?.name,
    })), 0);
  }

  getOffers(): Promise<Offer[]> {
    return delay(OFFERS, 0);
  }

  getCuisines(): Promise<Cuisine[]> {
    return delay(CUISINES, 0);
  }

  getPopularSearches(): Promise<string[]> {
    return delay(POPULAR_SEARCHES, 0);
  }

  /** Synchronous: coupons are needed for every bill recalculation. */
  get coupons(): Coupon[] {
    return COUPONS;
  }
}
