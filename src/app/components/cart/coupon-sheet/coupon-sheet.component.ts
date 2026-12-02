import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Cart, Coupon } from 'src/app/models/cart.model';
import { ApiService } from 'src/app/services/api/api.service';
import { CartService } from 'src/app/services/cart/cart.service';
import { couponIneligibility } from 'src/app/utils/bill';

interface CouponView {
  coupon: Coupon;
  reason: string | null;
}

/** Lists coupons with live eligibility; dismisses with the applied code. */
@Component({
  selector: 'app-coupon-sheet',
  template: `
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-title>Apply coupon</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="close()" aria-label="Close"><ion-icon slot="icon-only" name="close"></ion-icon></ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="app-container pad">
        <form class="code" (ngSubmit)="apply(code)">
          <label class="app-field" [class.invalid]="error">
            <ion-icon name="pricetag-outline" aria-hidden="true"></ion-icon>
            <input name="code" [(ngModel)]="code" placeholder="Enter coupon code" autocapitalize="characters"
                   aria-label="Coupon code" (input)="error = ''" />
          </label>
          <ion-button type="submit" fill="clear" [disabled]="!code?.trim()">Apply</ion-button>
        </form>
        <p class="error" *ngIf="error" role="alert"><ion-icon name="alert-circle" aria-hidden="true"></ion-icon>{{ error }}</p>

        <h3 class="app-eyebrow list-title">Available coupons</h3>
        <article class="coupon app-card" *ngFor="let c of coupons" [class.disabled]="c.reason">
          <div class="ticket">
            <span>{{ c.coupon.type === 'free_delivery' ? 'FREE' : c.coupon.type === 'flat' ? '₹' + c.coupon.value : c.coupon.value + '%' }}</span>
            <small>{{ c.coupon.type === 'free_delivery' ? 'DELIVERY' : 'OFF' }}</small>
          </div>
          <div class="body">
            <div class="top">
              <strong class="code-tag">{{ c.coupon.code }}</strong>
              <button type="button" class="app-link" *ngIf="!c.reason" (click)="apply(c.coupon.code)">
                {{ applied === c.coupon.code ? 'Applied' : 'Apply' }}
              </button>
            </div>
            <h4>{{ c.coupon.title }}</h4>
            <p>{{ c.coupon.description }}</p>
            <p class="reason" *ngIf="c.reason">{{ c.reason }}</p>
          </div>
        </article>
      </div>
    </ion-content>
  `,
  styles: [`
    .pad { padding-top: 16px; padding-bottom: 24px; }
    .code { display: flex; align-items: center; gap: 4px; }
    .code .app-field { flex: 1; }
    .code input { text-transform: uppercase; letter-spacing: 0.04em; }
    .code input::placeholder { text-transform: none; letter-spacing: 0; }
    .code .app-field.invalid { border-color: var(--app-error); }
    .error { display: flex; align-items: center; gap: 6px; margin-top: 8px; font-size: 13px; color: var(--app-error); }
    .list-title { margin: 24px 0 12px; }
    .coupon { display: flex; border: 1px solid var(--app-divider); box-shadow: none; }
    .coupon + .coupon { margin-top: 12px; }
    .coupon.disabled .ticket { background: #c4c7cf; }
    .coupon.disabled h4, .coupon.disabled .code-tag { color: var(--app-text-secondary); }
    .ticket {
      flex-shrink: 0; width: 64px; display: flex; flex-direction: column; align-items: center; justify-content: center;
      background: var(--app-primary); color: #fff; font-family: var(--app-font-display);
      -webkit-mask: radial-gradient(circle 7px at 100% 50%, transparent 98%, #000) ;
              mask: radial-gradient(circle 7px at 100% 50%, transparent 98%, #000);
    }
    .ticket span { font-size: 17px; font-weight: 800; }
    .ticket small { font-size: 9px; font-weight: 700; letter-spacing: 0.1em; }
    .body { flex: 1; padding: 12px 14px; min-width: 0; }
    .top { display: flex; align-items: center; justify-content: space-between; }
    .code-tag { font-size: 13px; letter-spacing: 0.06em; padding: 2px 8px; border: 1px dashed var(--app-primary-border); border-radius: 6px; color: var(--app-primary-dark); }
    h4 { margin-top: 8px; font-size: 15px; font-weight: 700; }
    p { margin-top: 2px; font-size: 13px; color: var(--app-text-secondary); }
    .reason { margin-top: 6px; color: var(--app-error); font-size: 12px; }
  `],
})
export class CouponSheetComponent implements OnInit {
  code = '';
  error = '';
  applied?: string;
  coupons: CouponView[] = [];

  constructor(
    private modalCtrl: ModalController,
    private cartService: CartService,
    private api: ApiService,
  ) { }

  ngOnInit() {
    const cart: Cart | null = this.cartService.snapshot;
    this.applied = cart?.couponCode;
    const itemTotal = (cart?.items || []).reduce((s, l) => s + l.unitPrice * l.quantity, 0);
    this.coupons = this.api.coupons
      .map(coupon => ({ coupon, reason: cart ? couponIneligibility(coupon, cart, itemTotal) : 'Your cart is empty' }))
      .sort((a, b) => Number(!!a.reason) - Number(!!b.reason));
  }

  apply(code: string) {
    const result = this.cartService.applyCoupon(code);
    if (!result.ok) {
      this.error = result.message;
      return;
    }
    this.modalCtrl.dismiss(code.trim().toUpperCase(), 'applied');
  }

  close() {
    this.modalCtrl.dismiss();
  }
}
