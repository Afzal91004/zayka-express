import { Component, NgModule, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { ComponentsModule } from 'src/app/components/components.module';
import { CartLine } from 'src/app/models/cart.model';
import { Order, OrderStatus } from 'src/app/models/order.model';
import { CartService } from 'src/app/services/cart/cart.service';
import { OrderService } from 'src/app/services/order/order.service';
import { lineTotal } from 'src/app/utils/bill';
import { getTrackingState } from 'src/app/utils/tracking';

const PAYMENT_LABEL: Record<string, string> = { cod: 'Cash on delivery', upi: 'UPI', card: 'Card' };

@Component({
  selector: 'app-order-detail',
  template: `
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/orders" text=""></ion-back-button></ion-buttons>
        <ion-title>Order #{{ order?.id }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <app-empty-state *ngIf="!loading && !order" illustration="orders" title="Order not found"
        message="This order may have been removed.">
        <ion-button [routerLink]="['/', 'tabs', 'orders']">View orders</ion-button>
      </app-empty-state>

      <div class="app-container app-narrow page" *ngIf="order">
        <section class="app-card app-card-pad head">
          <img [src]="order.restaurant.cover" [alt]="order.restaurant.name" />
          <div class="h-text">
            <h2>{{ order.restaurant.name }}</h2>
            <p>{{ order.restaurant.address }}</p>
            <p class="app-muted">{{ order.createdAt | date: 'EEEE, d MMM y · h:mm a' }}</p>
          </div>
          <app-status-pill [status]="status"></app-status-pill>
        </section>

        <ion-button *ngIf="active" expand="block" (click)="track()">
          <ion-icon slot="start" name="navigate-outline"></ion-icon>
          Track this order
        </ion-button>

        <section class="app-card app-card-pad">
          <div class="app-card-title"><h3>Items</h3><span class="app-muted">{{ order.bill.itemCount }} items</span></div>
          <div class="line" *ngFor="let l of order.items">
            <app-veg-mark [veg]="l.veg"></app-veg-mark>
            <div class="l-text">
              <strong>{{ l.name }} <span>× {{ l.quantity }}</span></strong>
              <small *ngIf="l.selections.length">{{ options(l) }}</small>
            </div>
            <span class="app-price">₹{{ total(l) | number: '1.2-2' }}</span>
          </div>
          <p class="note" *ngIf="order.instructions">
            <ion-icon name="create-outline" aria-hidden="true"></ion-icon>“{{ order.instructions }}”
          </p>
        </section>

        <app-bill-details [bill]="order.bill" [expanded]="true" [collapsible]="false"
          [totalLabel]="totalLabel" [past]="!active"></app-bill-details>

        <section class="app-card app-card-pad meta">
          <div class="row"><span>Payment</span><strong>{{ payment }}</strong></div>
          <div class="row"><span>Order ID</span><strong>#{{ order.id }}</strong></div>
          <div class="row"><span>Contact</span><strong>{{ order.contact.name }}, +91 {{ order.contact.phone }}</strong></div>
          <div class="app-divider"></div>
          <app-address-summary [address]="order.address" [label]="active ? 'Delivering to' : 'Delivered to'"></app-address-summary>
        </section>

        <div class="actions">
          <ion-button fill="outline" color="dark" (click)="help()">
            <ion-icon slot="start" name="headset-outline"></ion-icon>Get help
          </ion-button>
          <ion-button (click)="reorder()">
            <ion-icon slot="start" name="refresh"></ion-icon>Reorder
          </ion-button>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .page { padding-top: 16px; }
    .page > * + * { margin-top: 12px; }
    .page > ion-button { margin-left: 0; margin-right: 0; }
    .head { display: flex; align-items: flex-start; gap: 12px; }
    .head img { width: 52px; height: 52px; border-radius: var(--app-radius-sm); object-fit: cover; }
    .h-text { flex: 1; min-width: 0; }
    .h-text h2 { font-size: 18px; font-weight: 700; }
    .h-text p { margin-top: 2px; font-size: 13px; color: var(--app-text-secondary); }
    .line { display: flex; align-items: flex-start; gap: 10px; padding: 8px 0; }
    .line app-veg-mark { margin-top: 3px; }
    .l-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .l-text strong { font-size: 15px; font-weight: 600; }
    .l-text strong span { font-weight: 400; color: var(--app-text-secondary); }
    .l-text small { font-size: 12px; color: var(--app-text-secondary); }
    .line .app-price { font-size: 14px; }
    .note { display: flex; align-items: center; gap: 6px; margin-top: 8px; font-size: 13px; font-style: italic; color: var(--app-text-secondary); }
    .row { display: flex; justify-content: space-between; gap: 12px; padding: 6px 0; font-size: 14px; }
    .row span { color: var(--app-text-secondary); }
    .row strong { font-weight: 600; text-align: right; }
    .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .actions ion-button { margin: 0; }
  `],
})
export class OrderDetailPage implements OnInit {
  order: Order | undefined;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private orders: OrderService,
    private cartService: CartService,
    private router: Router,
  ) { }

  async ngOnInit() {
    this.order = await this.orders.getOrder(this.route.snapshot.paramMap.get('orderId'));
    this.loading = false;
  }

  get status(): OrderStatus {
    return this.order ? getTrackingState(this.order).status : 'placed';
  }

  get active() {
    return this.order ? getTrackingState(this.order).isActive : false;
  }

  get payment() {
    return PAYMENT_LABEL[this.order?.paymentMethod || 'cod'];
  }

  get totalLabel() {
    if (this.status === 'cancelled') return 'Order total';
    if (this.active && this.order?.paymentMethod === 'cod') return 'To pay on delivery';
    return 'Total paid';
  }

  options(l: CartLine) {
    return l.selections.map(s => s.name).join(', ');
  }

  total(l: CartLine) {
    return lineTotal(l);
  }

  track() {
    this.router.navigate(['/', 'tabs', 'orders', this.order.id, 'track']);
  }

  help() {
    this.router.navigate(['/', 'tabs', 'help'], { queryParams: { order: this.order.id } });
  }

  async reorder() {
    if (this.order && await this.cartService.reorder(this.order)) this.router.navigate(['/', 'tabs', 'cart']);
  }
}

@NgModule({
  imports: [CommonModule, IonicModule, ComponentsModule, RouterModule.forChild([{ path: '', component: OrderDetailPage }])],
  declarations: [OrderDetailPage],
})
export class OrderDetailPageModule {}
