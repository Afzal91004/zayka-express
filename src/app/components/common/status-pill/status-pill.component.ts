import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { OrderStatus } from 'src/app/models/order.model';
import { STATUS_LABEL, statusTone } from 'src/app/utils/tracking';

const ICONS: Record<string, string> = {
  success: 'checkmark-circle',
  error: 'close-circle',
  primary: 'bicycle',
  warning: 'time',
};

@Component({
  selector: 'app-status-pill',
  template: `
    <span class="pill" [ngClass]="tone">
      <ion-icon [name]="icon" aria-hidden="true"></ion-icon>
      {{ label }}
    </span>
  `,
  styles: [`
    :host { display: inline-flex; }
    .pill {
      display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 9px;
      border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap;
    }
    ion-icon { font-size: 13px; }
    .success { background: var(--app-success-soft); color: var(--app-success); }
    .error { background: var(--app-error-soft); color: var(--app-error); }
    .primary { background: var(--app-primary-soft); color: var(--app-primary-dark); }
    .warning { background: var(--app-warning-soft); color: #a8701c; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusPillComponent {
  @Input() status: OrderStatus = 'placed';

  get label() {
    return STATUS_LABEL[this.status];
  }

  get tone() {
    return statusTone(this.status);
  }

  get icon() {
    return ICONS[this.tone] || 'time';
  }
}
