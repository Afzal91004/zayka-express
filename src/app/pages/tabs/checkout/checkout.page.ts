import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule, ModalController, NavController } from '@ionic/angular';
import { Subscription, combineLatest } from 'rxjs';
import { ComponentsModule } from 'src/app/components/components.module';
import { AddressPickerComponent } from 'src/app/components/cart/address-picker/address-picker.component';
import { CouponSheetComponent } from 'src/app/components/cart/coupon-sheet/coupon-sheet.component';
import { Address } from 'src/app/models/address.model';
import { Bill, Cart, CartLine } from 'src/app/models/cart.model';
import { PaymentMethod } from 'src/app/models/order.model';
import { User } from 'src/app/models/user.model';
import { AddressService } from 'src/app/services/address/address.service';
import { CartService } from 'src/app/services/cart/cart.service';
import { GlobalService } from 'src/app/services/global/global.service';
import { OrderService } from 'src/app/services/order/order.service';
import { UserService } from 'src/app/services/user/user.service';
import { lineTotal } from 'src/app/utils/bill';

interface PaymentOption {
  id: PaymentMethod;
  label: string;
  hint: string;
  icon: string;
  available: boolean;
}

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
})
export class CheckoutPage implements OnInit, OnDestroy {

  cart: Cart | null = null;
  bill: Bill | null = null;
  address: Address | null = null;
  user: User | null = null;
  payment: PaymentMethod = 'cod';
  showItems = false;
  placing = false;

  /** Only cash on delivery works today; online methods need a payment gateway. */
  readonly payments: PaymentOption[] = [
    { id: 'cod', label: 'Cash on delivery', hint: 'Pay when your order arrives', icon: 'cash-outline', available: true },
    { id: 'upi', label: 'UPI', hint: 'Coming soon', icon: 'phone-portrait-outline', available: false },
    { id: 'card', label: 'Credit or debit card', hint: 'Coming soon', icon: 'card-outline', available: false },
  ];

  private subs: Subscription[] = [];

  constructor(
    private cartService: CartService,
    private addressService: AddressService,
    private userService: UserService,
    private orderService: OrderService,
    private global: GlobalService,
    private modalCtrl: ModalController,
    private navCtrl: NavController,
  ) { }

  ngOnInit() {
    this.subs.push(
      combineLatest([this.cartService.cart$, this.cartService.bill$]).subscribe(([cart, bill]) => {
        this.cart = cart;
        this.bill = bill;
      }),
      this.addressService.selected$.subscribe(a => (this.address = a)),
      this.userService.user$.subscribe(u => (this.user = u)),
    );
  }

  get eta(): Date {
    return new Date(Date.now() + ((this.cart?.restaurant?.delivery_time || 30) + 5) * 60000);
  }

  get canPlace() {
    return !!this.cart?.items?.length && !!this.address && !this.bill?.minOrderShortfall && !this.placing
      && !!this.user?.name && !!this.user?.phone;
  }

  get selectedPayment() {
    return this.payments.find(p => p.id === this.payment);
  }

  lineTotal = lineTotal;

  optionsText(line: CartLine) {
    return line.selections.map(s => s.name).join(', ');
  }

  choosePayment(p: PaymentOption) {
    if (p.available) this.payment = p.id;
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

  async openCoupons() {
    const modal = await this.modalCtrl.create({
      component: CouponSheetComponent,
      breakpoints: [0, 0.85],
      initialBreakpoint: 0.85,
      cssClass: 'app-sheet',
    });
    await modal.present();
  }

  removeCoupon() {
    this.cartService.removeCoupon();
  }

  editContact() {
    this.navCtrl.navigateForward(['/', 'tabs', 'profile']);
  }

  async placeOrder() {
    if (!this.canPlace || !this.cart || !this.bill || !this.address || !this.user) return;
    this.placing = true;
    await this.global.showLoader('Placing your order…');
    try {
      const order = await this.orderService.placeOrder({
        cart: this.cart,
        bill: this.bill,
        address: this.address,
        paymentMethod: this.payment,
        contact: { name: this.user.name, phone: this.user.phone },
      });
      this.cartService.clear();
      await this.global.hideLoader();
      this.navCtrl.navigateRoot(['/', 'tabs', 'order-success', order.id], { animationDirection: 'forward' });
    } catch {
      await this.global.hideLoader();
      this.global.errorToast('We could not place your order. Please try again.');
    } finally {
      this.placing = false;
    }
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }
}

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ComponentsModule,
    RouterModule.forChild([{ path: '', component: CheckoutPage }]),
  ],
  declarations: [CheckoutPage],
})
export class CheckoutPageModule {}
