import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CartLine } from 'src/app/models/cart.model';
import { lineTotal } from 'src/app/utils/bill';

@Component({
  selector: 'app-cart-line',
  template: `
    <div class="line">
      <app-veg-mark [veg]="line?.veg" class="mark"></app-veg-mark>
      <div class="info">
        <h4>{{ line?.name }}</h4>
        <p class="options" *ngIf="options">{{ options }}</p>
        <p class="unit">₹{{ line?.unitPrice | number: '1.0-2' }} each</p>
        <button type="button" class="remove" (click)="remove.emit(line)" [attr.aria-label]="'Remove ' + line?.name">
          <ion-icon name="trash-outline" aria-hidden="true"></ion-icon> Remove
        </button>
      </div>
      <div class="right">
        <app-qty-stepper size="sm" [value]="line?.quantity" [label]="line?.name" [trashAtOne]="true"
                         (add)="increment.emit(line)" (remove)="decrement.emit(line)"></app-qty-stepper>
        <span class="total app-price">₹{{ total | number: '1.0-2' }}</span>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .line { display: flex; gap: 12px; padding: 14px 0; }
    .mark { margin-top: 3px; }
    .info { flex: 1; min-width: 0; }
    h4 { font-family: var(--app-font-body); font-size: 15px; font-weight: 600; line-height: 1.35; }
    .options { margin-top: 3px; font-size: 12px; line-height: 1.45; color: var(--app-text-secondary); }
    .unit { margin-top: 3px; font-size: 12px; color: var(--app-text-muted); }
    .remove {
      all: unset; display: inline-flex; align-items: center; gap: 4px; margin-top: 8px;
      font-size: 12px; font-weight: 600; color: var(--app-text-secondary); cursor: pointer;
    }
    .remove:active { color: var(--app-error); }
    .right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
    .total { font-size: 15px; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartLineComponent {
  @Input() line: CartLine;
  @Output() increment = new EventEmitter<CartLine>();
  @Output() decrement = new EventEmitter<CartLine>();
  @Output() remove = new EventEmitter<CartLine>();

  get options() {
    return (this.line?.selections || []).map(s => s.name).join(', ');
  }

  get total() {
    return this.line ? lineTotal(this.line) : 0;
  }
}
