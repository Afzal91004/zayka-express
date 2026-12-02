import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionSheetController, AlertController } from '@ionic/angular';
import { Subject, Subscription, debounceTime } from 'rxjs';
import { Restaurant } from 'src/app/models/restaurant.model';
import { Cuisine } from 'src/app/models/user.model';
import { ApiService, DishResult } from 'src/app/services/api/api.service';
import {
  DEFAULT_FILTERS, PRICE_LABELS, PriceBand, SORT_LABELS, SearchFilters, SearchService, SortOption, activeFilterCount,
} from 'src/app/services/search/search.service';

type ViewState = 'initial' | 'loading' | 'results' | 'empty' | 'error';

@Component({
  selector: 'app-search',
  templateUrl: './search.page.html',
  styleUrls: ['./search.page.scss'],
})
export class SearchPage implements OnInit, OnDestroy {

  @ViewChild('searchInput') searchInput: ElementRef<HTMLInputElement>;

  query = '';
  filters: SearchFilters = { ...DEFAULT_FILTERS, cuisines: [] };
  state: ViewState = 'initial';

  restaurants: Restaurant[] = [];
  dishes: DishResult[] = [];
  showAllDishes = false;

  recent: string[] = [];
  cuisines: Cuisine[] = [];
  popularSearches: string[] = [];
  popularDishes: DishResult[] = [];
  topRestaurants: Restaurant[] = [];

  readonly sortLabels = SORT_LABELS;
  readonly priceLabels = PRICE_LABELS;

  private allRestaurants: Restaurant[] = [];
  private allDishes: DishResult[] = [];
  private dataReady: Promise<void>;
  private input$ = new Subject<void>();
  private subs: Subscription[] = [];

  constructor(
    private api: ApiService,
    private searchService: SearchService,
    private route: ActivatedRoute,
    private router: Router,
    private actionSheet: ActionSheetController,
    private alertCtrl: AlertController,
  ) { }

  ngOnInit() {
    this.dataReady = this.loadData();
    this.subs.push(
      this.searchService.recent$.subscribe(r => (this.recent = r)),
      this.input$.pipe(debounceTime(250)).subscribe(() => this.run()),
      this.route.queryParamMap.subscribe(params => {
        const cuisine = params.get('cuisine');
        if (cuisine) {
          this.query = '';
          this.filters = { ...DEFAULT_FILTERS, cuisines: [cuisine] };
          this.run();
        }
      }),
    );
  }

  ionViewDidEnter() {
    if (this.state === 'initial') setTimeout(() => this.searchInput?.nativeElement.focus(), 150);
  }

  async loadData() {
    try {
      const [restaurants, dishes, cuisines, popular, best] = await Promise.all([
        this.api.getRestaurants(),
        this.api.getAllDishes(),
        this.api.getCuisines(),
        this.api.getPopularSearches(),
        this.api.getBestSellers(),
      ]);
      this.allRestaurants = restaurants;
      this.allDishes = dishes;
      this.cuisines = cuisines;
      this.popularSearches = popular;
      this.popularDishes = best.slice(0, 4);
      this.topRestaurants = [...restaurants].sort((a, b) => b.rating - a.rating).slice(0, 3);
    } catch {
      this.state = 'error';
      throw new Error('load failed');
    }
  }

  get filterCount() {
    return activeFilterCount(this.filters);
  }

  get isSearching() {
    return !!this.query.trim() || this.filterCount > 0;
  }

  get emptyMessage() {
    return this.query.trim()
      ? `We couldn't find anything for “${this.query.trim()}”. Try a different spelling or fewer filters.`
      : 'No restaurants match these filters. Try removing some.';
  }

  get visibleDishes() {
    return this.showAllDishes ? this.dishes : this.dishes.slice(0, 4);
  }

  onInput(value: string) {
    this.query = value;
    if (!this.isSearching) {
      this.state = 'initial';
      return;
    }
    this.state = 'loading';
    this.input$.next();
  }

  submit() {
    this.searchService.addRecent(this.query);
    this.searchInput?.nativeElement.blur();
    this.run();
  }

  useTerm(term: string) {
    this.query = term;
    this.searchService.addRecent(term);
    this.run();
  }

  clearQuery() {
    this.query = '';
    this.onInput('');
    this.searchInput?.nativeElement.focus();
  }

  async run() {
    if (!this.isSearching) {
      this.state = 'initial';
      return;
    }
    this.state = 'loading';
    try {
      await this.dataReady;
      const results = this.searchService.search(this.query, this.filters, this.allRestaurants, this.allDishes);
      this.restaurants = results.restaurants;
      this.dishes = results.dishes;
      this.showAllDishes = false;
      this.state = results.restaurants.length || results.dishes.length ? 'results' : 'empty';
    } catch {
      this.state = 'error';
    }
  }

  retry() {
    this.dataReady = this.loadData();
    this.run();
  }

  /* ---------- Filters ---------- */

  toggle(key: 'rating4' | 'fastDelivery' | 'pureVeg' | 'offers') {
    this.filters = { ...this.filters, [key]: !this.filters[key] };
    this.run();
  }

  resetFilters() {
    this.filters = { ...DEFAULT_FILTERS, cuisines: [] };
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
    this.run();
  }

  async chooseSort() {
    const sheet = await this.actionSheet.create({
      header: 'Sort by',
      buttons: [
        ...(Object.keys(SORT_LABELS) as SortOption[]).map(key => ({
          text: SORT_LABELS[key],
          cssClass: this.filters.sort === key ? 'action-sheet-selected' : '',
          handler: () => {
            this.filters = { ...this.filters, sort: key };
            this.run();
          },
        })),
        { text: 'Cancel', role: 'cancel' },
      ],
    });
    await sheet.present();
  }

  async choosePrice() {
    const sheet = await this.actionSheet.create({
      header: 'Cost for two',
      buttons: [
        ...(Object.keys(PRICE_LABELS) as PriceBand[]).map(key => ({
          text: PRICE_LABELS[key],
          cssClass: this.filters.price === key ? 'action-sheet-selected' : '',
          handler: () => {
            this.filters = { ...this.filters, price: this.filters.price === key ? null : key };
            this.run();
          },
        })),
        { text: 'Any price', handler: () => { this.filters = { ...this.filters, price: null }; this.run(); } },
        { text: 'Cancel', role: 'cancel' },
      ],
    });
    await sheet.present();
  }

  async chooseCuisines() {
    const alert = await this.alertCtrl.create({
      header: 'Cuisines',
      inputs: this.allCuisineNames.map(name => ({
        type: 'checkbox' as const,
        label: name,
        value: name,
        checked: this.filters.cuisines.includes(name),
      })),
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Apply',
          handler: (values: string[]) => {
            this.filters = { ...this.filters, cuisines: values || [] };
            this.run();
          },
        },
      ],
    });
    await alert.present();
  }

  get allCuisineNames(): string[] {
    return Array.from(new Set(this.allRestaurants.reduce<string[]>((all, r) => all.concat(r.cuisines), []))).sort();
  }

  get cuisineLabel() {
    const c = this.filters.cuisines;
    if (!c.length) return 'Cuisine';
    return c.length === 1 ? c[0] : `${c.length} cuisines`;
  }

  /* ---------- Navigation ---------- */

  openRestaurant(r: Restaurant) {
    if (this.query.trim()) this.searchService.addRecent(this.query);
    this.router.navigate(['/', 'tabs', 'restaurants', r.uid]);
  }

  openDish(d: DishResult) {
    if (this.query.trim()) this.searchService.addRecent(this.query);
    this.router.navigate(['/', 'tabs', 'restaurants', d.restaurant.uid], { queryParams: { dish: d.item.id } });
  }

  openCuisine(name: string) {
    this.query = '';
    this.filters = { ...DEFAULT_FILTERS, cuisines: [name] };
    this.run();
  }

  removeRecent(term: string, e: Event) {
    e.stopPropagation();
    this.searchService.removeRecent(term);
  }

  clearRecent() {
    this.searchService.clearRecent();
  }

  trackByUid(_: number, r: Restaurant) {
    return r.uid;
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }
}
