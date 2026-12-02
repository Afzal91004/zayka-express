import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, ModalController } from '@ionic/angular';
import { Subscription, combineLatest } from 'rxjs';
import { AddressPickerComponent } from 'src/app/components/cart/address-picker/address-picker.component';
import { CouponSheetComponent } from 'src/app/components/cart/coupon-sheet/coupon-sheet.component';
import { Address } from 'src/app/models/address.model';
import { Bill, Cart, CartLine } from 'src/app/models/cart.model';
import { AddressService } from 'src/app/services/address/address.service';
import { CartService } from 'src/app/services/cart/cart.service';
import { GlobalService } from 'src/app/services/global/global.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
})
export class CartPage implements OnInit, OnDestroy {

  @ViewChild(IonContent) content: IonContent;

  cart: Cart | null = null;
  bill: Bill | null = null;
  address: Address | null = null;
  instructions = '';
  billOpen = true;
  /** True when opened from a restaurant (no tab bar), so show a back button. */
  standalone = false;

  private subs: Subscription[] = [];

  constructor(
    private cartService: CartService,
    private addressService: AddressService,
    private modalCtrl: ModalController,
    private global: GlobalService,
    private router: Router,
  ) { }

  ngOnInit() {
    this.standalone = !this.router.url.startsWith('/tabs/cart');
    this.subs.push(
      combineLatest([this.cartService.cart$, this.cartService.bill$]).subscribe(([cart, bill]) => {
        this.cart = cart;
        this.bill = bill;
        this.instructions = cart?.instructions || '';
      }),
      this.addressService.selected$.subscribe(a => (this.address = a)),
    );
  }

  get canCheckout() {
    return !!this.address && !this.bill?.minOrderShortfall;
  }

  increment(line: CartLine) {
    this.cartService.increment(line.lineId);
  }

  decrement(line: CartLine) {
    this.cartService.decrement(line.lineId);
  }

  async remove(line: CartLine) {
    this.cartService.remove(line.lineId);
    this.global.toast(`${line.name} removed`, 'trash-outline');
  }

  saveInstructions() {
    this.cartService.setInstructions(this.instructions.trim());
  }

  async openCoupons() {
    const modal = await this.modalCtrl.create({
      component: CouponSheetComponent,
      breakpoints: [0, 0.85],
      initialBreakpoint: 0.85,
      cssClass: 'app-sheet',
    });
    await modal.present();
    const { data, role } = await modal.onWillDismiss();
    if (role === 'applied') this.global.toast(`${data} applied`, 'pricetag');
  }

  removeCoupon() {
    this.cartService.removeCoupon();
  }

  async changeAddress() {
    const modal = await this.modalCtrl.create({
      component: AddressPickerComponent,
      breakpoints: [0, 0.6, 0.9],
      initialBreakpoint: 0.6,
      cssClass: 'app-sheet',
    });
    await modal.present();
  }

  addAddress() {
    this.router.navigate(['/', 'tabs', 'address', 'edit-address'], { queryParams: { select: 1 } });
  }

  async viewBill() {
    this.billOpen = true;
    setTimeout(async () => {
      const el = document.getElementById('cart-bill');
      const scrollEl = await this.content.getScrollElement();
      if (el) this.content.scrollToPoint(0, scrollEl.scrollTop + el.getBoundingClientRect().top - 80, 400);
    });
  }

  browse() {
    this.router.navigate(['/', 'tabs', 'home']);
  }

  openRestaurant() {
    if (this.cart?.restaurant) this.router.navigate(['/', 'tabs', 'restaurants', this.cart.restaurant.uid]);
  }

  checkout() {
    this.saveInstructions();
    this.router.navigate(['/', 'tabs', 'checkout']);
  }

  trackByLine(_: number, line: CartLine) {
    return line.lineId;
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }
}
