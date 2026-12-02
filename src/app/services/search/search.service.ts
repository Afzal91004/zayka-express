import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Restaurant } from 'src/app/models/restaurant.model';
import { DishResult } from '../api/api.service';
import { StorageService } from '../storage/storage.service';

const RECENT_KEY = 'recentSearches';
const MAX_RECENT = 8;

export type SortOption = 'relevance' | 'rating' | 'delivery' | 'cost_low' | 'cost_high';
export type PriceBand = 'low' | 'mid' | 'high';

export interface SearchFilters {
  sort: SortOption;
  rating4: boolean;
  fastDelivery: boolean;
  pureVeg: boolean;
  offers: boolean;
  cuisines: string[];
  price: PriceBand | null;
}

export const DEFAULT_FILTERS: SearchFilters = {
  sort: 'relevance',
  rating4: false,
  fastDelivery: false,
  pureVeg: false,
  offers: false,
  cuisines: [],
  price: null,
};

export const SORT_LABELS: Record<SortOption, string> = {
  relevance: 'Relevance',
  rating: 'Rating: high to low',
  delivery: 'Delivery time',
  cost_low: 'Cost: low to high',
  cost_high: 'Cost: high to low',
};

export const PRICE_LABELS: Record<PriceBand, string> = {
  low: 'Under ₹300 for two',
  mid: '₹300 – ₹600 for two',
  high: 'Above ₹600 for two',
};

export interface SearchResults {
  restaurants: Restaurant[];
  dishes: DishResult[];
}

export function activeFilterCount(f: SearchFilters): number {
  return [f.rating4, f.fastDelivery, f.pureVeg, f.offers, !!f.price, f.cuisines.length > 0, f.sort !== 'relevance']
    .filter(Boolean).length;
}

/** Local search over mock data plus recent-search history. */
@Injectable({
  providedIn: 'root'
})
export class SearchService {

  private readonly _recent = new BehaviorSubject<string[]>([]);
  readonly recent$ = this._recent.asObservable();

  constructor(private storage: StorageService) {
    this.storage.getJSON<string[]>(RECENT_KEY).then(list => this._recent.next(Array.isArray(list) ? list : []));
  }

  addRecent(term: string) {
    const value = term.trim();
    if (value.length < 2) return;
    const next = [value, ...this._recent.value.filter(t => t.toLowerCase() !== value.toLowerCase())].slice(0, MAX_RECENT);
    this._recent.next(next);
    this.storage.setJSON(RECENT_KEY, next);
  }

  removeRecent(term: string) {
    const next = this._recent.value.filter(t => t !== term);
    this._recent.next(next);
    this.storage.setJSON(RECENT_KEY, next);
  }

  clearRecent() {
    this._recent.next([]);
    this.storage.removeStorage(RECENT_KEY);
  }

  search(query: string, filters: SearchFilters, restaurants: Restaurant[], dishes: DishResult[]): SearchResults {
    const q = query.trim().toLowerCase();

    const restaurantPasses = (r: Restaurant) =>
      (!filters.rating4 || r.rating >= 4) &&
      (!filters.fastDelivery || r.delivery_time <= 30) &&
      (!filters.pureVeg || !!r.pureVeg) &&
      (!filters.offers || !!r.offers?.length) &&
      (!filters.cuisines.length || r.cuisines.some(c => filters.cuisines.includes(c))) &&
      (!filters.price || priceBandOf(r.price) === filters.price);

    // Match dish names and their menu category ("pizza" finds everything under "Wood-fired Pizzas").
    const dishMatches = q
      ? dishes.filter(d => d.item.name.toLowerCase().includes(q) || (d.category || '').toLowerCase().includes(q))
      : [];

    let matchedRestaurants = restaurants.filter(r => {
      if (!restaurantPasses(r)) return false;
      if (!q) return true;
      return r.name.toLowerCase().includes(q)
        || r.cuisines.some(c => c.toLowerCase().includes(q))
        || dishMatches.some(d => d.restaurant.uid === r.uid);
    });

    matchedRestaurants = this.sort(matchedRestaurants, filters.sort, q);

    const allowed = new Set(matchedRestaurants.map(r => r.uid));
    const matchedDishes = dishMatches
      .filter(d => allowed.has(d.restaurant.uid))
      .filter(d => !filters.pureVeg || d.item.veg);

    return { restaurants: matchedRestaurants, dishes: matchedDishes };
  }

  private sort(list: Restaurant[], sort: SortOption, q: string): Restaurant[] {
    const sorted = [...list];
    switch (sort) {
      case 'rating': return sorted.sort((a, b) => b.rating - a.rating);
      case 'delivery': return sorted.sort((a, b) => a.delivery_time - b.delivery_time);
      case 'cost_low': return sorted.sort((a, b) => a.price - b.price);
      case 'cost_high': return sorted.sort((a, b) => b.price - a.price);
      default:
        // Relevance: name matches first, then rating.
        return sorted.sort((a, b) => {
          const an = q && a.name.toLowerCase().includes(q) ? 1 : 0;
          const bn = q && b.name.toLowerCase().includes(q) ? 1 : 0;
          return bn - an || b.rating - a.rating;
        });
    }
  }
}

export function priceBandOf(priceForTwo: number): PriceBand {
  if (priceForTwo < 300) return 'low';
  if (priceForTwo <= 600) return 'mid';
  return 'high';
}
