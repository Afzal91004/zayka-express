import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Item } from 'src/app/models/item.model';

/** Menu list row. Emits intent only — the page decides how to add or customise. */
@Component({
  selector: 'app-food-row',
  template: `
    <div class="row" (click)="open.emit(item)" role="button" tabindex="0" (keydown.enter)="open.emit(item)"
         [attr.aria-label]="item?.name + ', ₹' + item?.price">
      <div class="details">
        <div class="tags">
          <app-veg-mark [veg]="item?.veg"></app-veg-mark>
          <span class="app-badge" *ngIf="item?.bestseller"><ion-icon name="flame" aria-hidden="true"></ion-icon>Bestseller</span>
        </div>
        <h4>{{ item?.name }}</h4>
        <p class="price app-price">₹{{ item?.price }}</p>
        <p class="desc app-clamp-2">{{ item?.desc }}</p>
      </div>

      <div class="media" [class.no-photo]="!item?.cover">
        <img *ngIf="item?.cover" [src]="item.cover" [alt]="item.name" loading="lazy" />
        <div class="action">
          <app-qty-stepper [value]="quantity" [label]="item?.name" (add)="add.emit(item)" (remove)="remove.emit(item)"></app-qty-stepper>
          <span class="custom" *ngIf="item?.customizations?.length">Customisable</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .row { display: flex; gap: 16px; padding: 18px 0 22px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .details { flex: 1; min-width: 0; }
    .tags { display: flex; align-items: center; gap: 8px; min-height: 22px; }
    .tags .app-badge ion-icon { font-size: 11px; }
    h4 { margin-top: 6px; font-family: var(--app-font-display); font-size: 17px; font-weight: 700; line-height: 1.3; }
    .price { margin-top: 4px; font-size: 16px; }
    .desc { margin-top: 8px; font-size: 13px; line-height: 1.5; color: var(--app-text-secondary); }
    .media { position: relative; flex-shrink: 0; width: 124px; min-height: 152px; }
    .media img { width: 124px; height: 116px; border-radius: var(--app-radius-sm); object-fit: cover; background: var(--app-input); }
    .action { position: absolute; left: 50%; top: 98px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 4px; }
    .media.no-photo { width: auto; min-height: 0; display: flex; align-items: center; }
    .media.no-photo .action { position: static; transform: none; }
    .custom { font-size: 11px; color: var(--app-text-muted); white-space: nowrap; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoodRowComponent {
  @Input() item: Item;
  @Input() quantity = 0;
  @Output() add = new EventEmitter<Item>();
  @Output() remove = new EventEmitter<Item>();
  @Output() open = new EventEmitter<Item>();
}
