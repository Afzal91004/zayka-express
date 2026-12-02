import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Address } from 'src/app/models/address.model';

/** One-line delivery address with an optional "Change" action. */
@Component({
  selector: 'app-address-summary',
  template: `
    <div class="addr">
      <span class="icon-bubble"><ion-icon [name]="icon" aria-hidden="true"></ion-icon></span>
      <div class="text">
        <span class="app-eyebrow">{{ label }}</span>
        <strong class="app-ellipsis">{{ address?.title }}</strong>
        <span class="app-clamp-2">{{ address?.house }}<ng-container *ngIf="address?.landmark">, {{ address.landmark }}</ng-container>, {{ address?.address }}</span>
      </div>
      <button *ngIf="actionLabel" type="button" class="app-link" (click)="action.emit()">{{ actionLabel }}</button>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .addr { display: flex; align-items: flex-start; gap: 12px; }
    .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
    strong { font-size: 15px; font-weight: 600; margin-top: 1px; }
    .text > span:last-child { font-size: 13px; line-height: 1.45; color: var(--app-text-secondary); }
    .app-link { flex-shrink: 0; padding-top: 2px; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddressSummaryComponent {
  @Input() address: Address;
  @Input() label = 'Deliver to';
  @Input() actionLabel?: string;
  @Output() action = new EventEmitter<void>();

  get icon() {
    switch (this.address?.type) {
      case 'home': return 'home';
      case 'work': return 'briefcase';
      default: return 'location';
    }
  }
}
