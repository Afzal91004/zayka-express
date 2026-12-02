import { Component, NgModule, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { ComponentsModule } from 'src/app/components/components.module';
import { Order } from 'src/app/models/order.model';
import { CartService } from 'src/app/services/cart/cart.service';
import { OrderService } from 'src/app/services/order/order.service';
import { getTrackingState } from 'src/app/utils/tracking';

type OrderFilter = 'all' | 'active' | 'past';

@Component({
  selector: 'app-orders',
  template: `
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/account" text=""></ion-back-button></ion-buttons>
        <ion-title>My orders</ion-title>
      </ion-toolbar>
      <ion-toolbar class="seg">
        <div class="app-container app-narrow tabs" role="tablist" aria-label="Filter orders">
          <button type="button" *ngFor="let f of filters" class="app-chip" [class.active]="filter === f.id"
                  role="tab" [attr.aria-selected]="filter === f.id" (click)="filter = f.id">
            {{ f.label }} <span class="count">{{ count(f.id) }}</span>
          </button>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="app-container app-narrow list">
        <app-skeletons *ngIf="loading" type="list" [count]="3"></app-skeletons>

        <app-empty-state *ngIf="!loading && !visible.length" illustration="orders"
          [title]="filter === 'active' ? 'No ongoing orders' : 'No orders yet'"
          message="When you place an order, it will show up here.">
          <ion-button (click)="browse()">Browse restaurants</ion-button>
        </app-empty-state>

        <app-order-card *ngFor="let o of visible; trackBy: trackById" [order]="o" class="fade-up"
          (open)="open($event)" (reorder)="reorder($event)" (help)="help($event)" (track)="track($event)"></app-order-card>
      </div>
    </ion-content>
  `,
  styles: [`
    .seg { --min-height: 0; padding-bottom: 10px; }
    .tabs { display: flex; gap: 8px; }
    .count { font-size: 12px; opacity: 0.7; }
    .list { padding-top: 16px; }
    app-order-card + app-order-card { margin-top: 12px; }
  `],
})
export class OrdersPage implements OnInit, OnDestroy {
  orders: Order[] = [];
  loading = true;
  filter: OrderFilter = 'all';
  readonly filters: { id: OrderFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'active', label: 'Ongoing' },
    { id: 'past', label: 'Past' },
  ];
  private sub: Subscription;

  constructor(private orderService: OrderService, private cartService: CartService, private router: Router) { }

  async ngOnInit() {
    this.sub = this.orderService.orders$.subscribe(o => (this.orders = o));
    await this.orderService.load();
    this.loading = false;
  }

  private isActive(o: Order) {
    return getTrackingState(o).isActive;
  }

  count(filter: OrderFilter) {
    return this.byFilter(filter).length;
  }

  private byFilter(filter: OrderFilter) {
    if (filter === 'active') return this.orders.filter(o => this.isActive(o));
    if (filter === 'past') return this.orders.filter(o => !this.isActive(o));
    return this.orders;
  }

  get visible() {
    return this.byFilter(this.filter);
  }

  open(o: Order) {
    this.router.navigate(['/', 'tabs', 'orders', o.id]);
  }

  track(o: Order) {
    this.router.navigate(['/', 'tabs', 'orders', o.id, 'track']);
  }

  help(o: Order) {
    this.router.navigate(['/', 'tabs', 'help'], { queryParams: { order: o.id } });
  }

  async reorder(o: Order) {
    if (await this.cartService.reorder(o)) this.router.navigate(['/', 'tabs', 'cart']);
  }

  browse() {
    this.router.navigate(['/', 'tabs', 'home']);
  }

  trackById(_: number, o: Order) {
    return o.id;
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}

@NgModule({
  imports: [CommonModule, IonicModule, ComponentsModule, RouterModule.forChild([{ path: '', component: OrdersPage }])],
  declarations: [OrdersPage],
})
export class OrdersPageModule {}
