import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, IonContent, ModalController, NavController } from '@ionic/angular';
import { Subscription, combineLatest } from 'rxjs';
import { FoodDetailComponent } from 'src/app/components/food/food-detail/food-detail.component';
import { Bill, Cart } from 'src/app/models/cart.model';
import { Category } from 'src/app/models/category.model';
import { Item, SelectedOption } from 'src/app/models/item.model';
import { Restaurant } from 'src/app/models/restaurant.model';
import { ApiService } from 'src/app/services/api/api.service';
import { CartService } from 'src/app/services/cart/cart.service';
import { FavouritesService } from 'src/app/services/favourites/favourites.service';
import { GlobalService } from 'src/app/services/global/global.service';
import { SettingsService } from 'src/app/services/settings/settings.service';

interface MenuSection {
  category: Category;
  items: Item[];
}

@Component({
  selector: 'app-items',
  templateUrl: './items.page.html',
  styleUrls: ['./items.page.scss'],
})
export class ItemsPage implements OnInit, OnDestroy {

  @ViewChild(IonContent) content: IonContent;
  @ViewChild('chipBar') chipBar: ElementRef<HTMLElement>;
  @ViewChild('sticky') sticky: ElementRef<HTMLElement>;
  @ViewChild('menuSearch') menuSearch: ElementRef<HTMLInputElement>;

  id: string;
  restaurant: Restaurant | null = null;
  categories: Category[] = [];
  items: Item[] = [];
  popular: Item[] = [];
  sections: MenuSection[] = [];

  isLoading = true;
  notFound = false;
  query = '';
  vegOnly = false;
  activeCategory = '';
  scrolled = false;
  favourite = false;

  cart: Cart | null = null;
  bill: Bill | null = null;
  quantities: Record<string, number> = {};

  private subs: Subscription[] = [];
  private pendingDish: string | null = null;
  private scrollingTo = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private navCtrl: NavController,
    private api: ApiService,
    private cartService: CartService,
    private favourites: FavouritesService,
    private modalCtrl: ModalController,
    private alertCtrl: AlertController,
    private global: GlobalService,
    private settings: SettingsService,
  ) { }

  ngOnInit() {
    this.vegOnly = this.settings.snapshot.vegByDefault;
    this.id = this.route.snapshot.paramMap.get('restaurantId');
    this.pendingDish = this.route.snapshot.queryParamMap.get('dish');
    this.subs.push(
      combineLatest([this.cartService.cart$, this.cartService.bill$]).subscribe(([cart, bill]) => {
        this.cart = cart;
        this.bill = bill;
        this.quantities = {};
        (cart?.items || []).forEach(l => (this.quantities[l.itemId] = (this.quantities[l.itemId] || 0) + l.quantity));
      }),
      this.favourites.ids$.subscribe(ids => (this.favourite = ids.includes(this.id))),
    );
    this.load();
  }

  async load() {
    this.isLoading = true;
    this.notFound = false;
    try {
      const [restaurant, menu] = await Promise.all([this.api.getRestaurant(this.id), this.api.getMenu(this.id)]);
      if (!restaurant) {
        this.notFound = true;
        return;
      }
      this.restaurant = restaurant;
      this.categories = menu.categories;
      this.items = menu.items;
      this.popular = menu.items.filter(i => i.bestseller);
      this.buildSections();
      this.activeCategory = this.sections[0]?.category.id || '';
    } catch {
      this.notFound = true;
    } finally {
      this.isLoading = false;
    }

    if (this.pendingDish) {
      const item = this.items.find(i => i.id === this.pendingDish);
      this.pendingDish = null;
      if (item) setTimeout(() => this.openDetail(item), 300);
    }
  }

  /* ---------- Menu filtering ---------- */

  buildSections() {
    const q = this.query.trim().toLowerCase();
    this.sections = this.categories
      .map(category => ({
        category,
        items: this.items.filter(i =>
          i.category_id === category.id &&
          (!this.vegOnly || i.veg) &&
          (!q || i.name.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q))),
      }))
      .filter(s => s.items.length);
  }

  get isFiltering() {
    return !!this.query.trim() || this.vegOnly;
  }

  get resultCount() {
    return this.sections.reduce((n, s) => n + s.items.length, 0);
  }

  onQuery(value: string) {
    this.query = value;
    this.buildSections();
  }

  toggleVeg() {
    this.vegOnly = !this.vegOnly;
    this.buildSections();
  }

  clearFilters() {
    this.query = '';
    this.vegOnly = false;
    this.buildSections();
  }

  get ratingCount() {
    const n = this.restaurant?.totalRating || 0;
    return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);
  }

  get cartIsHere() {
    return !!this.cart?.items?.length && this.cart.restaurant?.uid === this.id;
  }

  /* ---------- Cart actions ---------- */

  async add(item: Item) {
    if (!this.restaurant) return;
    if (item.customizations?.length) {
      const lines = this.cartService.linesFor(item.id);
      if (lines.length) {
        const last = lines[lines.length - 1];
        const repeat = await this.askRepeat(item, last.selections);
        if (repeat === 'repeat') {
          this.cartService.increment(last.lineId);
          return;
        }
        if (repeat === 'cancel') return;
      }
      this.openDetail(item);
      return;
    }
    await this.cartService.add(this.restaurant, item);
  }

  remove(item: Item) {
    if (this.cartService.decrementItem(item.id) === 'ambiguous') {
      this.global.toast('This item has multiple customisations. Remove it from the cart.', 'information-circle', 3000);
    }
  }

  private async askRepeat(item: Item, selections: SelectedOption[]): Promise<'repeat' | 'new' | 'cancel'> {
    const alert = await this.alertCtrl.create({
      header: 'Repeat last customisation?',
      message: `${item.name}: ${selections.map(s => s.name).join(', ') || 'No add-ons'}`,
      buttons: [
        { text: "I'll choose", role: 'new' },
        { text: 'Repeat', role: 'repeat' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'repeat' ? 'repeat' : role === 'new' ? 'new' : 'cancel';
  }

  async openDetail(item: Item) {
    if (!this.restaurant) return;
    const modal = await this.modalCtrl.create({
      component: FoodDetailComponent,
      componentProps: { item, restaurant: this.restaurant },
      breakpoints: [0, 0.92],
      initialBreakpoint: 0.92,
      cssClass: 'app-sheet',
    });
    await modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role === 'confirm' && data) {
      const added = await this.cartService.add(this.restaurant, item, data.selections, data.quantity);
      if (added) this.global.toast(`${item.name} added to cart`);
    }
  }

  viewCart() {
    this.router.navigate(['/', 'tabs', 'restaurants', this.id, 'cart']);
  }

  toggleFavourite() {
    const on = this.favourites.toggle(this.id);
    this.global.toast(on ? 'Added to favourites' : 'Removed from favourites', on ? 'heart' : 'heart-dislike-outline');
  }

  back() {
    this.navCtrl.back();
  }

  focusSearch() {
    this.scrollToMenu().then(() => this.menuSearch?.nativeElement.focus());
  }

  /* ---------- Scroll & categories ---------- */

  async onScroll(ev: CustomEvent) {
    const top = (ev.detail as { scrollTop: number }).scrollTop;
    this.scrolled = top > 180;
    if (this.scrollingTo || !this.sections.length) return;

    const offset = this.stickyBottom() + 8;
    let current = this.sections[0].category.id;
    for (const s of this.sections) {
      const el = document.getElementById('cat-' + s.category.id);
      if (el && el.getBoundingClientRect().top <= offset) current = s.category.id;
    }
    if (current !== this.activeCategory) {
      this.activeCategory = current;
      this.centerChip(current);
    }
  }

  async scrollToCategory(id: string) {
    const el = document.getElementById('cat-' + id);
    if (!el) return;
    this.activeCategory = id;
    this.centerChip(id);
    const scrollEl = await this.content.getScrollElement();
    const target = scrollEl.scrollTop + el.getBoundingClientRect().top - this.stickyBottom() - 4;
    this.scrollingTo = true;
    await this.content.scrollToPoint(0, target, 350);
    setTimeout(() => (this.scrollingTo = false), 100);
  }

  private async scrollToMenu() {
    const scrollEl = await this.content.getScrollElement();
    const stickyEl = this.sticky?.nativeElement;
    if (!stickyEl) return;
    const target = scrollEl.scrollTop + stickyEl.getBoundingClientRect().top - this.topbarHeight();
    await this.content.scrollToPoint(0, Math.max(0, target), 300);
  }

  private stickyBottom(): number {
    return this.sticky?.nativeElement.getBoundingClientRect().bottom || 0;
  }

  private topbarHeight(): number {
    return (document.querySelector('.topbar') as HTMLElement | null)?.offsetHeight || 56;
  }

  private centerChip(id: string) {
    const bar = this.chipBar?.nativeElement;
    const chip = bar?.querySelector(`[data-cat="${id}"]`) as HTMLElement | null;
    if (bar && chip) {
      bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.offsetWidth / 2, behavior: 'smooth' });
    }
  }

  trackById(_: number, item: Item) {
    return item.id;
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }
}
