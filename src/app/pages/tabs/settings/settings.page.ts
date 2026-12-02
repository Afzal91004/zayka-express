import { Component, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { ComponentsModule } from 'src/app/components/components.module';
import { GlobalService } from 'src/app/services/global/global.service';
import { SearchService } from 'src/app/services/search/search.service';
import { AppSettings, SettingsService } from 'src/app/services/settings/settings.service';

@Component({
  selector: 'app-settings',
  template: `
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/account" text=""></ion-back-button></ion-buttons>
        <ion-title>Settings</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="app-container app-narrow page" *ngIf="settings.settings$ | async as s">
        <h2 class="app-eyebrow">Notifications</h2>
        <section class="app-card">
          <div class="row">
            <span class="r-text"><strong>Order updates</strong><span>Status changes for orders you place</span></span>
            <ion-toggle [checked]="s.orderUpdates" (ionChange)="set('orderUpdates', $event.detail.checked)" aria-label="Order updates"></ion-toggle>
          </div>
          <div class="row">
            <span class="r-text"><strong>Offers & recommendations</strong><span>Deals from restaurants near you</span></span>
            <ion-toggle [checked]="s.offers" (ionChange)="set('offers', $event.detail.checked)" aria-label="Offers and recommendations"></ion-toggle>
          </div>
        </section>
        <p class="hint">Saved on this device. Notifications will be sent once push messaging is connected.</p>

        <h2 class="app-eyebrow">Food preferences</h2>
        <section class="app-card">
          <div class="row">
            <span class="r-text"><strong>Show veg dishes only</strong><span>Turn on the veg filter on every menu</span></span>
            <ion-toggle [checked]="s.vegByDefault" (ionChange)="set('vegByDefault', $event.detail.checked)" aria-label="Show veg dishes only"></ion-toggle>
          </div>
        </section>

        <h2 class="app-eyebrow">Privacy</h2>
        <section class="app-card">
          <button type="button" class="row link" (click)="clearSearches()">
            <span class="r-text"><strong>Clear search history</strong><span>Remove your recent searches</span></span>
            <ion-icon name="trash-outline" aria-hidden="true"></ion-icon>
          </button>
          <a class="row link" [routerLink]="['/', 'tabs', 'legal', 'privacy']">
            <span class="r-text"><strong>Privacy policy</strong></span>
            <ion-icon name="chevron-forward" aria-hidden="true"></ion-icon>
          </a>
          <a class="row link" [routerLink]="['/', 'tabs', 'legal', 'terms']">
            <span class="r-text"><strong>Terms & conditions</strong></span>
            <ion-icon name="chevron-forward" aria-hidden="true"></ion-icon>
          </a>
        </section>

        <p class="version">Zayka Express · v0.0.1</p>
      </div>
    </ion-content>
  `,
  styles: [`
    .page { padding-top: 8px; }
    .app-eyebrow { margin: 20px 4px 8px; }
    .row { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 12px; width: 100%; padding: 14px 16px; }
    .row + .row { border-top: 1px solid var(--app-divider); }
    .row.link { cursor: pointer; color: inherit; }
    .row.link ion-icon { color: var(--app-text-muted); }
    .r-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .r-text strong { font-size: 15px; font-weight: 600; }
    .r-text span { font-size: 13px; color: var(--app-text-secondary); }
    .hint { margin: 8px 4px 0; font-size: 12px; color: var(--app-text-muted); }
    .version { margin-top: 28px; text-align: center; font-size: 12px; color: var(--app-text-muted); }
  `],
})
export class SettingsPage {
  constructor(public settings: SettingsService, private search: SearchService, private global: GlobalService) { }

  set(key: keyof AppSettings, value: boolean) {
    this.settings.update({ [key]: value });
  }

  clearSearches() {
    this.search.clearRecent();
    this.global.toast('Search history cleared', 'trash-outline');
  }
}

@NgModule({
  imports: [CommonModule, IonicModule, ComponentsModule, RouterModule.forChild([{ path: '', component: SettingsPage }])],
  declarations: [SettingsPage],
})
export class SettingsPageModule {}
