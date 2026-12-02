import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-section-header',
  template: `
    <div class="head">
      <div class="text">
        <h2>{{ title }}</h2>
        <p *ngIf="subtitle">{{ subtitle }}</p>
      </div>
      <button *ngIf="actionLabel" type="button" class="app-link action" (click)="action.emit()">
        {{ actionLabel }}
        <ion-icon name="chevron-forward" aria-hidden="true"></ion-icon>
      </button>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .head { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: 28px 0 14px; }
    h2 { font-size: var(--app-text-section); font-weight: 800; letter-spacing: -0.02em; }
    p { margin-top: 3px; font-size: 14px; color: var(--app-text-secondary); }
    .action { display: inline-flex; align-items: center; gap: 2px; flex-shrink: 0; padding-bottom: 2px; font-size: 14px; }
    .action ion-icon { font-size: 14px; }
    :host(.compact) .head { padding-top: 20px; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionHeaderComponent {
  @Input() title = '';
  @Input() subtitle?: string;
  @Input() actionLabel?: string;
  @Output() action = new EventEmitter<void>();
}
