import { Component, NgModule, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { PRICING } from 'src/app/utils/bill';

interface Section {
  heading: string;
  body: string;
}

interface Doc {
  title: string;
  intro: string;
  sections: Section[];
}

/**
 * Plain-language summaries of how this version of the app behaves.
 * Replace with legally reviewed documents before a public release.
 */
const DOCS: Record<string, Doc> = {
  terms: {
    title: 'Terms & conditions',
    intro: 'A plain-language summary of how ordering works in Zayka Express.',
    sections: [
      { heading: 'Placing an order', body: 'When you place an order, it is sent to the restaurant you ordered from. Menus, prices and availability are set by each restaurant and may change.' },
      { heading: 'Prices and charges', body: `Your bill always shows the item total, delivery fee, packaging charges (₹${PRICING.packagingPerItem} per item, up to ₹${PRICING.packagingMax}) and GST at ${PRICING.taxRate * 100}% before you confirm.` },
      { heading: 'Payment', body: 'Cash on delivery is currently the only supported payment method. Pay the delivery partner the amount shown in your bill.' },
      { heading: 'Coupons', body: 'Each coupon has its own minimum order value and may be limited to certain restaurants. Only one coupon can be used per order.' },
      { heading: 'Cancellations', body: 'Orders cannot be cancelled from the app once placed. Check your cart and delivery address before ordering.' },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    intro: 'What information the app uses and where it is kept.',
    sections: [
      { heading: 'Information you provide', body: 'Your name, mobile number, email, profile photo and delivery addresses are used to place and deliver orders.' },
      { heading: 'Where it is stored', body: 'In this version, your profile, addresses, cart, favourites, search history and order history are stored only on this device. Logging out deletes them.' },
      { heading: 'Location', body: 'Your location is used only when you add or edit an address on the map, to find your address. It is not tracked in the background.' },
      { heading: 'Maps', body: 'Address maps and address lookup are provided by Google Maps, which receives the map position you choose.' },
      { heading: 'Your choices', body: 'You can edit your profile and addresses at any time, clear your search history in Settings, or remove all data by logging out.' },
    ],
  },
};

@Component({
  selector: 'app-legal',
  template: `
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/account" text=""></ion-back-button></ion-buttons>
        <ion-title>{{ doc?.title }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <article class="app-container app-narrow page" *ngIf="doc">
        <div class="app-page-title">
          <h1>{{ doc.title }}</h1>
          <p>{{ doc.intro }}</p>
        </div>
        <section *ngFor="let s of doc.sections; let i = index">
          <h2><span>{{ i + 1 }}</span>{{ s.heading }}</h2>
          <p>{{ s.body }}</p>
        </section>
        <p class="note">This summary describes how the app currently works. It is not a substitute for reviewed legal terms.</p>
      </article>
    </ion-content>
  `,
  styles: [`
    ion-content { --background: var(--app-surface); }
    .page { padding-bottom: 32px; }
    section { margin-top: 24px; }
    h2 { display: flex; align-items: center; gap: 10px; font-size: 17px; font-weight: 700; }
    h2 span { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%;
              background: var(--app-primary-soft); color: var(--app-primary-dark); font-size: 12px; }
    section p { margin-top: 8px; padding-left: 34px; font-size: 15px; line-height: 1.65; color: var(--app-text-secondary); }
    .note { margin-top: 32px; padding: 12px 14px; border-radius: var(--app-radius-sm); background: var(--app-input);
            font-size: 12px; color: var(--app-text-secondary); }
  `],
})
export class LegalPage implements OnInit {
  doc: Doc | undefined;

  constructor(private route: ActivatedRoute) { }

  ngOnInit() {
    this.doc = DOCS[this.route.snapshot.paramMap.get('doc') || 'terms'] || DOCS['terms'];
  }
}

@NgModule({
  imports: [CommonModule, IonicModule, RouterModule.forChild([{ path: '', component: LegalPage }])],
  declarations: [LegalPage],
})
export class LegalPageModule {}
