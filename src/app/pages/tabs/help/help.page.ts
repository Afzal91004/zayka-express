import { Component, NgModule, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { ComponentsModule } from 'src/app/components/components.module';
import { Order } from 'src/app/models/order.model';
import { OrderService } from 'src/app/services/order/order.service';
import { getTrackingState } from 'src/app/utils/tracking';

interface Faq {
  q: string;
  a: string;
}

interface Topic {
  id: string;
  title: string;
  icon: string;
  faqs: Faq[];
}

/** FAQ content describes how this version of the app actually behaves. */
const TOPICS: Topic[] = [
  {
    id: 'orders', title: 'Orders & delivery', icon: 'bicycle-outline', faqs: [
      { q: 'How do I track my order?', a: 'Open Account → My orders and tap “Track” on an ongoing order. The timeline shows each step from order placed to delivered, with an estimated arrival time.' },
      { q: 'Can I cancel an order?', a: 'Cancelling from the app is not available yet. Please review your cart and address before placing an order.' },
      { q: 'How do I reorder a past meal?', a: 'Tap “Reorder” on any past order. Your cart is rebuilt with the same dishes and customisations, ready for checkout.' },
      { q: 'Some items were missing or incorrect', a: 'Open the order from My orders to see exactly what was billed. Keep the order ID handy when contacting the restaurant.' },
    ],
  },
  {
    id: 'payments', title: 'Payments & charges', icon: 'wallet-outline', faqs: [
      { q: 'Which payment methods can I use?', a: 'Cash on delivery is available today. UPI and card payments are coming soon.' },
      { q: 'How is the delivery fee calculated?', a: 'The delivery fee depends on the distance between the restaurant and your address. It is always shown in the bill before you place an order.' },
      { q: 'What are packaging charges?', a: 'Restaurants charge ₹5 per item for packaging, capped at ₹30 per order.' },
      { q: 'Why can’t I apply a coupon?', a: 'Each coupon has a minimum order value, and some only work at specific restaurants. The coupon list shows exactly why a code isn’t available yet.' },
    ],
  },
  {
    id: 'account', title: 'Account & addresses', icon: 'person-outline', faqs: [
      { q: 'How do I change my delivery address?', a: 'Tap your location at the top of the home screen or “Change” in the cart to pick a saved address, or add a new one.' },
      { q: 'How do I update my profile?', a: 'Go to Account and tap “Edit” next to your name to update your name, mobile number, email or photo.' },
      { q: 'Where is my data stored?', a: 'In this version, your profile, addresses, cart and order history are saved on this device only. Logging out clears them.' },
    ],
  },
];

@Component({
  selector: 'app-help',
  template: `
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/account" text=""></ion-back-button></ion-buttons>
        <ion-title>Help & support</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="app-container app-narrow page">
        <div class="app-page-title">
          <h1>How can we help?</h1>
          <p>Find answers about orders, payments and your account.</p>
        </div>

        <!-- Order context -->
        <section class="app-card app-card-pad order" *ngIf="order">
          <span class="app-eyebrow">Help with order #{{ order.id }}</span>
          <div class="o-row">
            <img [src]="order.restaurant.cover" [alt]="order.restaurant.name" />
            <div class="o-text">
              <strong>{{ order.restaurant.name }}</strong>
              <span>{{ order.createdAt | date: 'd MMM, h:mm a' }} · ₹{{ order.bill.total | number: '1.0-2' }}</span>
            </div>
            <app-status-pill [status]="status"></app-status-pill>
          </div>
          <div class="o-actions">
            <ion-button size="small" fill="outline" color="dark" (click)="openOrder()">View details</ion-button>
            <ion-button size="small" *ngIf="active" (click)="trackOrder()">Track order</ion-button>
          </div>
        </section>

        <label class="app-field search">
          <ion-icon name="search-outline" aria-hidden="true"></ion-icon>
          <input type="search" [(ngModel)]="query" placeholder="Search help articles" aria-label="Search help articles" />
        </label>

        <ng-container *ngFor="let t of filtered">
          <h2 class="topic"><ion-icon [name]="t.icon" aria-hidden="true"></ion-icon>{{ t.title }}</h2>
          <ion-accordion-group class="app-card faqs">
            <ion-accordion *ngFor="let f of t.faqs; let i = index" [value]="t.id + i">
              <ion-item slot="header" lines="none"><ion-label class="ion-text-wrap">{{ f.q }}</ion-label></ion-item>
              <div slot="content" class="answer">{{ f.a }}</div>
            </ion-accordion>
          </ion-accordion-group>
        </ng-container>

        <app-empty-state *ngIf="!filtered.length" illustration="no-results" [compact]="true"
          title="No articles found" message="Try different words, like “payment” or “address”."></app-empty-state>
      </div>
    </ion-content>
  `,
  styles: [`
    .page { padding-bottom: 24px; }
    .order { margin-top: 12px; }
    .o-row { display: flex; align-items: center; gap: 12px; margin-top: 10px; }
    .o-row img { width: 44px; height: 44px; border-radius: var(--app-radius-sm); object-fit: cover; }
    .o-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .o-text strong { font-size: 15px; font-weight: 600; }
    .o-text span { font-size: 13px; color: var(--app-text-secondary); }
    .o-actions { display: flex; gap: 8px; margin-top: 12px; }
    .o-actions ion-button { margin: 0; }
    .search { margin-top: 16px; background: var(--app-surface); border-color: var(--app-divider); }
    .topic { display: flex; align-items: center; gap: 8px; margin: 24px 0 10px; font-size: 17px; font-weight: 700; }
    .topic ion-icon { color: var(--app-primary); font-size: 20px; }
    .faqs ion-accordion + ion-accordion { border-top: 1px solid var(--app-divider); }
    .faqs ion-item { --padding-start: 16px; --inner-padding-end: 12px; --min-height: 52px; font-size: 15px; font-weight: 500; }
    .answer { padding: 0 16px 16px; font-size: 14px; line-height: 1.6; color: var(--app-text-secondary); }
  `],
})
export class HelpPage implements OnInit {
  query = '';
  order: Order | undefined;

  constructor(private route: ActivatedRoute, private orders: OrderService, private router: Router) { }

  async ngOnInit() {
    const id = this.route.snapshot.queryParamMap.get('order');
    if (id) this.order = await this.orders.getOrder(id);
  }

  get status() {
    return this.order ? getTrackingState(this.order).status : 'placed';
  }

  get active() {
    return this.order ? getTrackingState(this.order).isActive : false;
  }

  get filtered(): Topic[] {
    const q = this.query.trim().toLowerCase();
    if (!q) return TOPICS;
    return TOPICS
      .map(t => ({ ...t, faqs: t.faqs.filter(f => (f.q + ' ' + f.a).toLowerCase().includes(q)) }))
      .filter(t => t.faqs.length);
  }

  openOrder() {
    this.router.navigate(['/', 'tabs', 'orders', this.order.id]);
  }

  trackOrder() {
    this.router.navigate(['/', 'tabs', 'orders', this.order.id, 'track']);
  }
}

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, ComponentsModule, RouterModule.forChild([{ path: '', component: HelpPage }])],
  declarations: [HelpPage],
})
export class HelpPageModule {}
