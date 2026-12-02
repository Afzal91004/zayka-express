import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, combineLatest } from 'rxjs';
import { Order } from 'src/app/models/order.model';
import { User } from 'src/app/models/user.model';
import { AddressService } from 'src/app/services/address/address.service';
import { CartService } from 'src/app/services/cart/cart.service';
import { FavouritesService } from 'src/app/services/favourites/favourites.service';
import { GlobalService } from 'src/app/services/global/global.service';
import { OrderService } from 'src/app/services/order/order.service';
import { StorageService } from 'src/app/services/storage/storage.service';
import { initialsOf, UserService } from 'src/app/services/user/user.service';

interface MenuItem {
  icon: string;
  label: string;
  hint?: string;
  link: string[];
}

@Component({
  selector: 'app-account',
  templateUrl: './account.page.html',
  styleUrls: ['./account.page.scss'],
})
export class AccountPage implements OnInit, OnDestroy {

  user: User | null = null;
  orders: Order[] = [];
  addressCount = 0;
  favouriteCount = 0;
  loading = true;

  readonly primaryMenu: MenuItem[] = [
    { icon: 'receipt-outline', label: 'My orders', hint: 'Track, reorder or get help', link: ['/', 'tabs', 'orders'] },
    { icon: 'location-outline', label: 'Saved addresses', hint: 'Home, work and other places', link: ['/', 'tabs', 'address'] },
    { icon: 'heart-outline', label: 'Favourite restaurants', hint: 'Places you love', link: ['/', 'tabs', 'favourites'] },
  ];

  readonly supportMenu: MenuItem[] = [
    { icon: 'headset-outline', label: 'Help & support', link: ['/', 'tabs', 'help'] },
    { icon: 'settings-outline', label: 'Settings', link: ['/', 'tabs', 'settings'] },
    { icon: 'document-text-outline', label: 'Terms & conditions', link: ['/', 'tabs', 'legal', 'terms'] },
    { icon: 'shield-checkmark-outline', label: 'Privacy policy', link: ['/', 'tabs', 'legal', 'privacy'] },
  ];

  private sub: Subscription;

  constructor(
    private userService: UserService,
    private orderService: OrderService,
    private addressService: AddressService,
    private favourites: FavouritesService,
    private cartService: CartService,
    private storage: StorageService,
    private global: GlobalService,
    private router: Router,
  ) { }

  ngOnInit() {
    this.sub = combineLatest([
      this.userService.user$,
      this.orderService.orders$,
      this.addressService.addresses$,
      this.favourites.ids$,
    ]).subscribe(([user, orders, addresses, favs]) => {
      this.user = user;
      this.orders = orders;
      this.addressCount = addresses.length;
      this.favouriteCount = favs.length;
      this.loading = !user;
    });
  }

  get initials() {
    return initialsOf(this.user?.name);
  }

  get recentOrders() {
    return this.orders.slice(0, 2);
  }

  go(link: string[]) {
    this.router.navigate(link);
  }

  openOrder(o: Order) {
    this.router.navigate(['/', 'tabs', 'orders', o.id]);
  }

  trackOrder(o: Order) {
    this.router.navigate(['/', 'tabs', 'orders', o.id, 'track']);
  }

  help(o: Order) {
    this.router.navigate(['/', 'tabs', 'help'], { queryParams: { order: o.id } });
  }

  async reorder(o: Order) {
    if (await this.cartService.reorder(o)) this.router.navigate(['/', 'tabs', 'cart']);
  }

  async logout() {
    const ok = await this.global.confirm(
      'Log out?',
      'This clears your cart, saved addresses, favourites and order history from this device.',
      'Log out',
      true,
    );
    if (!ok) return;
    await this.storage.clearStorage();
    // Full reload resets every in-memory store to a clean session.
    window.location.assign('/');
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}
