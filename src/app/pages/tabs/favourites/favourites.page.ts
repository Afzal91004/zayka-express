import { Component, NgModule, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { ComponentsModule } from 'src/app/components/components.module';
import { Restaurant } from 'src/app/models/restaurant.model';
import { ApiService } from 'src/app/services/api/api.service';
import { FavouritesService } from 'src/app/services/favourites/favourites.service';

@Component({
  selector: 'app-favourites',
  template: `
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/account" text=""></ion-back-button></ion-buttons>
        <ion-title>Favourites</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="app-container page">
        <app-skeletons *ngIf="loading" type="restaurant" [count]="2"></app-skeletons>
        <app-empty-state *ngIf="!loading && !favourites.length" illustration="favourites" title="No favourites yet"
          message="Tap the heart on any restaurant to save it here for quick ordering.">
          <ion-button (click)="browse()">Explore restaurants</ion-button>
        </app-empty-state>
        <p class="count" *ngIf="!loading && favourites.length">{{ favourites.length }} saved restaurant{{ favourites.length === 1 ? '' : 's' }}</p>
        <div class="app-grid">
          <app-restaurant-card *ngFor="let r of favourites" [restaurant]="r" (click)="open(r)" class="fade-up"></app-restaurant-card>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .page { padding-top: 16px; }
    .count { margin-bottom: 12px; font-size: 14px; color: var(--app-text-secondary); }
  `],
})
export class FavouritesPage implements OnInit, OnDestroy {
  favourites: Restaurant[] = [];
  loading = true;
  private all: Restaurant[] = [];
  private sub: Subscription;

  constructor(private api: ApiService, private favs: FavouritesService, private router: Router) { }

  async ngOnInit() {
    this.all = await this.api.getRestaurants();
    this.sub = this.favs.ids$.subscribe(ids => {
      this.favourites = this.all.filter(r => ids.includes(r.uid));
      this.loading = false;
    });
  }

  open(r: Restaurant) {
    this.router.navigate(['/', 'tabs', 'restaurants', r.uid]);
  }

  browse() {
    this.router.navigate(['/', 'tabs', 'home']);
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}

@NgModule({
  imports: [CommonModule, IonicModule, ComponentsModule, RouterModule.forChild([{ path: '', component: FavouritesPage }])],
  declarations: [FavouritesPage],
})
export class FavouritesPageModule {}
