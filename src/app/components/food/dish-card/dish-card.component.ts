import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { DishResult } from 'src/app/services/api/api.service';

/** Compact dish card used in "Best sellers" and search results. */
@Component({
  selector: 'app-dish-card',
  template: `
    <article class="dish pressable" [class.row]="layout === 'row'">
      <div class="photo">
        <img *ngIf="dish?.item?.cover; else noPhoto" [src]="dish.item.cover" [alt]="dish.item.name" loading="lazy" />
        <ng-template #noPhoto><div class="placeholder"><ion-icon name="restaurant-outline"></ion-icon></div></ng-template>
      </div>
      <div class="info">
        <div class="name">
          <app-veg-mark [veg]="dish?.item?.veg"></app-veg-mark>
          <h4 class="app-ellipsis">{{ dish?.item?.name }}</h4>
        </div>
        <p class="from app-ellipsis">{{ dish?.restaurant?.name }}</p>
        <p class="price app-price">₹{{ dish?.item?.price }}</p>
      </div>
      <ion-icon *ngIf="layout === 'row'" name="chevron-forward" class="chev" aria-hidden="true"></ion-icon>
    </article>
  `,
  styles: [`
    :host { display: block; }
    .dish { width: 168px; }
    .photo { width: 100%; aspect-ratio: 1 / 1; border-radius: var(--app-radius); overflow: hidden; background: var(--app-input); }
    .photo img { width: 100%; height: 100%; object-fit: cover; }
    .placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--app-text-muted); font-size: 24px; }
    .info { padding-top: 10px; }
    .name { display: flex; align-items: center; gap: 6px; }
    h4 { font-size: 15px; font-weight: 700; min-width: 0; }
    .from { margin-top: 2px; font-size: 13px; color: var(--app-text-secondary); }
    .price { margin-top: 4px; font-size: 15px; }

    .dish.row { width: auto; display: flex; align-items: center; gap: 14px; padding: 12px 0; }
    .row .photo { width: 64px; height: 64px; flex-shrink: 0; border-radius: var(--app-radius-sm); }
    .row .info { flex: 1; min-width: 0; padding-top: 0; }
    .chev { color: var(--app-text-muted); font-size: 18px; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DishCardComponent {
  @Input() dish: DishResult;
  @Input() layout: 'card' | 'row' = 'card';
}
