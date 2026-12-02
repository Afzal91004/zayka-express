import { Component, NgModule, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { IonicModule, NavController } from '@ionic/angular';
import { ComponentsModule } from 'src/app/components/components.module';
import { Order } from 'src/app/models/order.model';
import { OrderService } from 'src/app/services/order/order.service';

const PAYMENT_LABEL: Record<string, string> = { cod: 'Cash on delivery', upi: 'UPI', card: 'Card' };

@Component({
  selector: 'app-order-success',
  template: `
    <ion-content>
      <div class="wrap app-container app-narrow" *ngIf="order; else missing">
        <app-illustration name="success" [size]="190"></app-illustration>
        <h1 class="fade-up">Order placed</h1>
        <p class="lead fade-up">{{ order.restaurant.name }} has received your order and will confirm it shortly.</p>

        <section class="app-card receipt fade-up">
          <div class="row">
            <span>Order ID</span>
            <strong>#{{ order.id }}</strong>
          </div>
          <div class="row">
            <span>Restaurant</span>
            <strong>{{ order.restaurant.name }}</strong>
          </div>
          <div class="row">
            <span>Amount</span>
            <strong class="app-price">₹{{ order.bill.total | number: '1.2-2' }}</strong>
          </div>
          <div class="row">
            <span>Payment</span>
            <strong>{{ payment }}</strong>
          </div>
          <div class="eta">
            <ion-icon name="time-outline" aria-hidden="true"></ion-icon>
            <span>Estimated arrival <strong>{{ arrival | date: 'h:mm a' }}</strong> · {{ order.estimatedMinutes }} min</span>
          </div>
        </section>

        <div class="actions">
          <ion-button expand="block" size="large" (click)="track()">
            <ion-icon slot="start" name="navigate-outline"></ion-icon>
            Track order
          </ion-button>
          <ion-button expand="block" fill="clear" color="dark" (click)="home()">Continue browsing</ion-button>
        </div>
      </div>

      <ng-template #missing>
        <app-empty-state illustration="orders" title="Order not found" message="We couldn't find this order.">
          <ion-button (click)="home()">Go home</ion-button>
        </app-empty-state>
      </ng-template>
    </ion-content>
  `,
  styles: [`
    ion-content { --background: var(--app-surface); }
    .wrap { display: flex; flex-direction: column; align-items: center; text-align: center;
            padding-top: calc(48px + var(--ion-safe-area-top, 0px)); padding-bottom: 24px; }
    h1 { margin-top: 12px; font-size: var(--app-text-page-title); font-weight: 800; letter-spacing: -0.02em; animation-delay: 0.3s; }
    .lead { max-width: 320px; margin-top: 8px; font-size: 15px; color: var(--app-text-secondary); animation-delay: 0.4s; }
    .receipt { width: 100%; margin-top: 28px; padding: 6px 16px; text-align: left; border: 1px solid var(--app-divider);
               box-shadow: none; animation-delay: 0.5s; }
    .row { display: flex; justify-content: space-between; gap: 12px; padding: 12px 0; font-size: 14px; border-bottom: 1px solid var(--app-divider); }
    .row span { color: var(--app-text-secondary); }
    .row strong { font-weight: 600; text-align: right; }
    .eta { display: flex; align-items: center; gap: 8px; padding: 14px 0; font-size: 14px; color: var(--app-text-secondary); }
    .eta ion-icon { font-size: 18px; color: var(--app-success); }
    .eta strong { color: var(--app-text); }
    .actions { width: 100%; margin-top: 24px; }
    .actions ion-button { margin: 0 0 8px; }
  `],
})
export class OrderSuccessPage implements OnInit {
  order: Order | undefined;

  constructor(private route: ActivatedRoute, private orders: OrderService, private navCtrl: NavController) { }

  async ngOnInit() {
    this.order = await this.orders.getOrder(this.route.snapshot.paramMap.get('orderId'));
  }

  get payment() {
    return PAYMENT_LABEL[this.order?.paymentMethod || 'cod'];
  }

  get arrival() {
    return new Date(new Date(this.order.createdAt).getTime() + this.order.estimatedMinutes * 60000);
  }

  track() {
    this.navCtrl.navigateForward(['/', 'tabs', 'orders', this.order.id, 'track']);
  }

  home() {
    this.navCtrl.navigateRoot(['/', 'tabs', 'home'], { animationDirection: 'back' });
  }
}

@NgModule({
  imports: [CommonModule, IonicModule, ComponentsModule, RouterModule.forChild([{ path: '', component: OrderSuccessPage }])],
  declarations: [OrderSuccessPage],
})
export class OrderSuccessPageModule {}
