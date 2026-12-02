import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Bill } from 'src/app/models/cart.model';

/** Itemised bill. Collapsible on the cart, always open on order details. */
@Component({
  selector: 'app-bill-details',
  template: `
    <section class="bill app-card" [attr.id]="anchorId">
      <button type="button" class="head" (click)="toggle()" [attr.aria-expanded]="open" [disabled]="!collapsible">
        <ion-icon name="receipt-outline" class="lead" aria-hidden="true"></ion-icon>
        <div class="head-text">
          <h3>{{ title }}</h3>
          <span *ngIf="!open">Incl. taxes and charges</span>
        </div>
        <strong class="app-price">₹{{ bill?.total | number: '1.2-2' }}</strong>
        <ion-icon *ngIf="collapsible" [name]="open ? 'chevron-up' : 'chevron-down'" class="chev" aria-hidden="true"></ion-icon>
      </button>

      <div class="rows" *ngIf="open">
        <div class="row">
          <span>Item total</span>
          <span>₹{{ bill?.itemTotal | number: '1.2-2' }}</span>
        </div>
        <div class="row" *ngIf="bill?.discount">
          <span class="saving">Coupon discount <em *ngIf="bill?.couponCode">({{ bill.couponCode }})</em></span>
          <span class="saving">− ₹{{ bill.discount | number: '1.2-2' }}</span>
        </div>
        <div class="row">
          <span>Delivery fee</span>
          <span>
            <s *ngIf="bill?.deliveryDiscount" class="app-strike">₹{{ bill.deliveryFee | number: '1.2-2' }}</s>
            <b *ngIf="bill?.deliveryDiscount" class="saving free">FREE</b>
            <ng-container *ngIf="!bill?.deliveryDiscount">₹{{ bill?.deliveryFee | number: '1.2-2' }}</ng-container>
          </span>
        </div>
        <div class="row">
          <span>Packaging charges</span>
          <span>₹{{ bill?.packagingFee | number: '1.2-2' }}</span>
        </div>
        <div class="row">
          <span>Taxes (GST 5%)</span>
          <span>₹{{ bill?.taxes | number: '1.2-2' }}</span>
        </div>
        <div class="app-divider-dashed"></div>
        <div class="row total">
          <span>{{ totalLabel }}</span>
          <span class="app-price">₹{{ bill?.total | number: '1.2-2' }}</span>
        </div>
      </div>

      <div class="savings" *ngIf="bill?.savings > 0">
        <ion-icon name="sparkles" aria-hidden="true"></ion-icon>
        You {{ past ? 'saved' : 'are saving' }} ₹{{ bill.savings | number: '1.0-2' }} on this order
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .head {
      all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 12px; width: 100%;
      padding: 16px; cursor: pointer;
    }
    .head[disabled] { cursor: default; }
    .lead { font-size: 20px; color: var(--app-text-secondary); }
    .head-text { flex: 1; min-width: 0; }
    .head-text h3 { font-size: 16px; font-weight: 700; }
    .head-text span { font-size: 12px; color: var(--app-text-secondary); }
    .head strong { font-size: 17px; }
    .chev { color: var(--app-text-secondary); }
    .rows { padding: 0 16px 14px; animation: app-fade-up 0.25s var(--app-ease); }
    .row { display: flex; justify-content: space-between; gap: 12px; padding: 5px 0; font-size: 14px; color: var(--app-text-secondary); }
    .row span:last-child { color: var(--app-text); text-align: right; }
    .row em { font-style: normal; }
    .row.total { font-size: 16px; font-weight: 700; color: var(--app-text); }
    .row.total span:last-child { font-size: 18px; }
    .saving { color: var(--app-success) !important; }
    .free { margin-left: 6px; font-weight: 700; }
    .savings {
      display: flex; align-items: center; gap: 8px; padding: 10px 16px;
      background: var(--app-success-soft); color: var(--app-success); font-size: 13px; font-weight: 600;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillDetailsComponent {
  @Input() bill: Bill;
  @Input() collapsible = true;
  @Input() set expanded(v: boolean) { this.open = v; }
  @Input() title = 'Bill details';
  @Input() totalLabel = 'To pay';
  @Input() past = false;
  @Input() anchorId?: string;

  open = false;

  toggle() {
    if (this.collapsible) this.open = !this.open;
  }
}
