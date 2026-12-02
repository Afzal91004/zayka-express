import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { AddressPickerComponent } from 'src/app/components/cart/address-picker/address-picker.component';
import { Address } from 'src/app/models/address.model';
import { Order } from 'src/app/models/order.model';
import { Restaurant } from 'src/app/models/restaurant.model';
import { Cuisine, Offer, User } from 'src/app/models/user.model';
import { AddressService } from 'src/app/services/address/address.service';
import { ApiService, DishResult } from 'src/app/services/api/api.service';
import { CartService } from 'src/app/services/cart/cart.service';
import { OrderService } from 'src/app/services/order/order.service';
import { initialsOf, UserService } from 'src/app/services/user/user.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit, OnDestroy {

  isLoading = true;
  hasError = false;

  restaurants: Restaurant[] = [];
  popular: Restaurant[] = [];
  recommended: Restaurant[] = [];
  offers: Offer[] = [];
  cuisines: Cuisine[] = [];
  bestSellers: DishResult[] = [];
  recentOrders: Order[] = [];
  activeOffer = 0;

  address: Address | null = null;
  user: User | null = null;
  private orders: Order[] = [];
  private subs: Subscription[] = [];

  constructor(
    private api: ApiService,
    private router: Router,
    private modalCtrl: ModalController,
    private addressService: AddressService,
    private userService: UserService,
    private orderService: OrderService,
    private cartService: CartService,
  ) { }

  ngOnInit() {
    this.subs.push(
      this.addressService.selected$.subscribe(a => (this.address = a)),
      this.userService.user$.subscribe(u => (this.user = u)),
      this.orderService.orders$.subscribe(orders => {
        this.orders = orders;
        this.buildPersonalised();
      }),
    );
    this.load();
  }

  async load(event?: CustomEvent) {
    if (!event) this.isLoading = true;
    this.hasError = false;
    try {
      const [restaurants, offers, cuisines, bestSellers] = await Promise.all([
        this.api.getRestaurants(),
        this.api.getOffers(),
        this.api.getCuisines(),
        this.api.getBestSellers(),
      ]);
      this.restaurants = restaurants;
      this.offers = offers;
      this.cuisines = cuisines;
      this.bestSellers = bestSellers;
      this.popular = [...restaurants].sort((a, b) => b.rating - a.rating);
      this.buildPersonalised();
    } catch {
      this.hasError = true;
    } finally {
      this.isLoading = false;
      (event?.target as HTMLIonRefresherElement | undefined)?.complete();
    }
  }

  /** Recently ordered + recommendations based on cuisines the user orders. */
  private buildPersonalised() {
    const seen = new Set<string>();
    this.recentOrders = this.orders
      .filter(o => o.status !== 'cancelled')
      .filter(o => (seen.has(o.restaurant.uid) ? false : (seen.add(o.restaurant.uid), true)))
      .slice(0, 5);

    const liked = new Set(this.recentOrders.reduce<string[]>((all, o) => all.concat(o.restaurant.cuisines || []), []));
    const score = (r: Restaurant) => r.cuisines.filter(c => liked.has(c)).length * 2 + r.rating;
    this.recommended = [...this.restaurants]
      .filter(r => !seen.has(r.uid))
      .sort((a, b) => score(b) - score(a))
      .slice(0, 4);
    if (this.recommended.length < 2) this.recommended = [...this.restaurants].slice(0, 4);
  }

  get initials() {
    return initialsOf(this.user?.name);
  }

  get greeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }

  onOfferScroll(el: HTMLElement) {
    const card = el.querySelector('app-offer-card') as HTMLElement | null;
    if (!card) return;
    const width = card.offsetWidth + 12;
    this.activeOffer = Math.min(this.offers.length - 1, Math.round(el.scrollLeft / width));
  }

  scrollToOffer(el: HTMLElement, index: number) {
    const card = el.querySelector('app-offer-card') as HTMLElement | null;
    if (card) el.scrollTo({ left: index * (card.offsetWidth + 12), behavior: 'smooth' });
  }

  openOffer(offer: Offer) {
    if (offer.restaurantId) this.openRestaurant(offer.restaurantId);
  }

  openRestaurant(uid: string) {
    this.router.navigate(['/', 'tabs', 'restaurants', uid]);
  }

  openDish(dish: DishResult) {
    this.router.navigate(['/', 'tabs', 'restaurants', dish.restaurant.uid], { queryParams: { dish: dish.item.id } });
  }

  openHistory() {
    this.router.navigate(['/', 'tabs', 'orders']);
  }

  openCuisine(cuisine: Cuisine) {
    this.router.navigate(['/', 'tabs', 'search'], { queryParams: { cuisine: cuisine.name } });
  }

  async reorder(order: Order) {
    const ok = await this.cartService.reorder(order);
    if (ok) this.router.navigate(['/', 'tabs', 'cart']);
  }

  async chooseAddress() {
    const modal = await this.modalCtrl.create({
      component: AddressPickerComponent,
      breakpoints: [0, 0.6, 0.9],
      initialBreakpoint: 0.6,
      cssClass: 'app-sheet',
    });
    await modal.present();
  }

  trackByUid(_: number, r: Restaurant) {
    return r.uid;
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }
}
