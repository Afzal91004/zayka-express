import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Order, OrderStatus } from 'src/app/models/order.model';
import { getTrackingState } from 'src/app/utils/tracking';

@Component({
  selector: 'app-order-card',
  template: `
    <article class="order app-card">
      <header class="head" (click)="open.emit(order)" role="button" tabindex="0" (keydown.enter)="open.emit(order)"
              [attr.aria-label]="'Order from ' + order?.restaurant?.name">
        <img [src]="order?.restaurant?.cover" [alt]="order?.restaurant?.name" loading="lazy" />
        <div class="head-text">
          <h3 class="app-ellipsis">{{ order?.restaurant?.name }}</h3>
          <p>{{ order?.createdAt | date: 'd MMM y, h:mm a' }}</p>
          <p class="id">Order #{{ order?.id }}</p>
        </div>
        <app-status-pill [status]="status"></app-status-pill>
      </header>

      <ul class="items" (click)="open.emit(order)">
        <li *ngFor="let line of order?.items">
          <app-veg-mark [veg]="line.veg"></app-veg-mark>
          <span class="app-ellipsis">{{ line.name }}</span>
          <span class="qty">× {{ line.quantity }}</span>
        </li>
      </ul>

      <footer class="foot">
        <div class="total">
          <span>{{ totalLabel }}</span>
          <strong class="app-price">₹{{ order?.bill?.total | number: '1.2-2' }}</strong>
        </div>
        <div class="actions">
          <ion-button *ngIf="isActive" size="small" fill="outline" color="dark" (click)="track.emit(order)">Track</ion-button>
          <ion-button *ngIf="!isActive" size="small" fill="outline" color="dark" (click)="help.emit(order)">
            <ion-icon slot="start" name="headset-outline"></ion-icon>
            Help
          </ion-button>
          <ion-button size="small" (click)="reorder.emit(order)">
            <ion-icon slot="start" name="refresh"></ion-icon>
            Reorder
          </ion-button>
        </div>
      </footer>
    </article>
  `,
  styles: [`
    :host { display: block; }
    .head { display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; cursor: pointer; }
    .head img { width: 52px; height: 52px; border-radius: var(--app-radius-sm); object-fit: cover; }
    .head-text { flex: 1; min-width: 0; }
    h3 { font-size: 16px; font-weight: 700; }
    .head-text p { margin-top: 1px; font-size: 12px; color: var(--app-text-secondary); }
    .head-text .id { color: var(--app-text-muted); }
    .items { list-style: none; margin: 0; padding: 10px 16px; border-top: 1px dashed var(--app-divider); cursor: pointer; }
    .items li { display: flex; align-items: center; gap: 8px; padding: 3px 0; font-size: 14px; }
    .items li span:nth-child(2) { flex: 1; min-width: 0; }
    .qty { color: var(--app-text-secondary); }
    .foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px 14px; border-top: 1px solid var(--app-divider); }
    .total { display: flex; flex-direction: column; }
    .total span { font-size: 12px; color: var(--app-text-secondary); }
    .total strong { font-size: 17px; }
    .actions { display: flex; gap: 8px; }
    .actions ion-button { margin: 0; --padding-start: 12px; --padding-end: 12px; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderCardComponent {
  @Input() order: Order;
  @Output() open = new EventEmitter<Order>();
  @Output() reorder = new EventEmitter<Order>();
  @Output() help = new EventEmitter<Order>();
  @Output() track = new EventEmitter<Order>();

  get status(): OrderStatus {
    return this.order ? getTrackingState(this.order).status : 'placed';
  }

  get isActive() {
    return this.order ? getTrackingState(this.order).isActive : false;
  }

  get totalLabel() {
    if (this.status === 'cancelled') return 'Order total';
    if (this.isActive && this.order?.paymentMethod === 'cod') return 'To pay on delivery';
    return 'Total paid';
  }
}
