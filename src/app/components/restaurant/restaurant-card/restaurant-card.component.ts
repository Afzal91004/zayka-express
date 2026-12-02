import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Restaurant } from 'src/app/models/restaurant.model';
import { FavouritesService } from 'src/app/services/favourites/favourites.service';

@Component({
  selector: 'app-restaurant-card',
  templateUrl: './restaurant-card.component.html',
  styleUrls: ['./restaurant-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RestaurantCardComponent implements OnInit, OnDestroy {
  @Input() restaurant: Restaurant;
  /** 'list' = full-width card, 'compact' = carousel card. */
  @Input() variant: 'list' | 'compact' = 'list';

  favourite = false;
  private sub: Subscription;

  constructor(private favourites: FavouritesService, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.sub = this.favourites.ids$.subscribe(ids => {
      this.favourite = ids.includes(this.restaurant?.uid);
      this.cdr.markForCheck();
    });
  }

  get cuisines() {
    return this.restaurant?.cuisines?.join(' • ') || '';
  }

  get offer() {
    return this.restaurant?.offers?.[0];
  }

  toggleFavourite(e: Event) {
    e.stopPropagation();
    e.preventDefault();
    this.favourites.toggle(this.restaurant.uid);
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}
