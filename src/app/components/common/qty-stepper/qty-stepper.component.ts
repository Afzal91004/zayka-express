import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * ADD button that turns into a [- n +] stepper. The number re-renders on
 * change so it gets a small pop animation.
 */
@Component({
  selector: 'app-qty-stepper',
  template: `
    <button *ngIf="!value" type="button" class="add" [class.sm]="size === 'sm'" (click)="onAdd($event)"
            [attr.aria-label]="'Add ' + label">
      ADD
      <ion-icon name="add" aria-hidden="true"></ion-icon>
    </button>
    <div *ngIf="value" class="stepper" [class.sm]="size === 'sm'" role="group" [attr.aria-label]="label + ' quantity'">
      <button type="button" (click)="onRemove($event)" [attr.aria-label]="'Remove one ' + label">
        <ion-icon [name]="value === 1 && trashAtOne ? 'trash-outline' : 'remove'"></ion-icon>
      </button>
      <span class="value" *ngFor="let v of [value]" aria-live="polite">{{ v }}</span>
      <button type="button" (click)="onAdd($event)" [attr.aria-label]="'Add one more ' + label">
        <ion-icon name="add"></ion-icon>
      </button>
    </div>
  `,
  styles: [`
    :host { display: inline-flex; }
    .add, .stepper {
      box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center;
      height: 36px; min-width: 96px; border-radius: 10px; font-family: var(--app-font-body);
      user-select: none; -webkit-tap-highlight-color: transparent;
    }
    .sm { height: 32px; min-width: 88px; }
    .add {
      all: unset; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      height: 36px; min-width: 96px; border-radius: 10px; cursor: pointer;
      background: #fff; color: var(--app-success); border: 1px solid #cfe9dc;
      font-size: 14px; font-weight: 700; letter-spacing: 0.04em;
      box-shadow: 0 3px 10px rgba(25, 27, 35, 0.08);
      transition: transform 0.15s var(--app-ease), background 0.15s;
    }
    .add.sm { height: 32px; min-width: 88px; font-size: 13px; }
    .add ion-icon { font-size: 14px; }
    .add:active { transform: scale(0.95); background: var(--app-success-soft); }
    .stepper {
      justify-content: space-between; background: var(--app-success); color: #fff;
      box-shadow: 0 3px 10px rgba(21, 155, 98, 0.25);
      animation: grow 0.18s var(--app-ease);
    }
    .stepper button {
      all: unset; display: flex; align-items: center; justify-content: center;
      width: 32px; height: 100%; cursor: pointer; font-size: 16px;
    }
    .stepper button:active { background: rgba(255, 255, 255, 0.15); }
    .value { min-width: 20px; text-align: center; font-weight: 700; font-size: 15px; animation: pop 0.22s var(--app-ease); }
    @keyframes pop { 0% { transform: scale(0.6); opacity: 0.4; } 100% { transform: scale(1); opacity: 1; } }
    @keyframes grow { from { transform: scale(0.9); } }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QtyStepperComponent {
  @Input() value = 0;
  @Input() size: 'md' | 'sm' = 'md';
  @Input() label = 'item';
  /** Show a trash icon instead of minus when one remains. */
  @Input() trashAtOne = false;
  @Output() add = new EventEmitter<void>();
  @Output() remove = new EventEmitter<void>();

  onAdd(e: Event) {
    e.stopPropagation();
    this.add.emit();
  }

  onRemove(e: Event) {
    e.stopPropagation();
    this.remove.emit();
  }
}
