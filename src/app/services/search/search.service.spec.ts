import { TestBed } from '@angular/core/testing';
import { CATEGORIES, ITEMS, RESTAURANTS } from 'src/app/data/mock-data';
import { DishResult } from '../api/api.service';
import { DEFAULT_FILTERS, SearchService } from './search.service';

const dishes: DishResult[] = ITEMS.map(item => ({
  item,
  restaurant: RESTAURANTS.find(r => r.uid === item.uid),
  category: CATEGORIES.find(c => c.id === item.category_id)?.name,
}));
const filters = (changes = {}) => ({ ...DEFAULT_FILTERS, cuisines: [], ...changes });

describe('SearchService', () => {
  let service: SearchService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SearchService);
  });

  it('finds dishes by name and by menu category', () => {
    const { dishes: found, restaurants } = service.search('pizza', filters(), RESTAURANTS, dishes);
    expect(found.map(d => d.item.name)).toContain('Margherita');
    expect(restaurants.map(r => r.uid)).toEqual(['r-forno']);
  });

  it('applies pure-veg and cuisine filters', () => {
    const veg = service.search('', filters({ pureVeg: true }), RESTAURANTS, dishes);
    expect(veg.restaurants.every(r => r.pureVeg)).toBeTrue();
    const south = service.search('', filters({ cuisines: ['South Indian'] }), RESTAURANTS, dishes);
    expect(south.restaurants.map(r => r.uid)).toEqual(['r-udupi']);
  });

  it('sorts by delivery time', () => {
    const { restaurants } = service.search('', filters({ sort: 'delivery' }), RESTAURANTS, dishes);
    const times = restaurants.map(r => r.delivery_time);
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });

  it('returns nothing for an unknown term', () => {
    const r = service.search('sushi', filters(), RESTAURANTS, dishes);
    expect(r.restaurants.length + r.dishes.length).toBe(0);
  });

  it('keeps recent searches unique and most-recent first', () => {
    service.addRecent('Pizza');
    service.addRecent('Biryani');
    service.addRecent('pizza');
    let recent: string[] = [];
    service.recent$.subscribe(r => (recent = r)).unsubscribe();
    expect(recent).toEqual(['pizza', 'Biryani']);
  });
});
