import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { IllustrationName } from '../illustration/illustration.component';

/** Illustration + message + optional actions (projected). */
@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty fade-up" [class.compact]="compact">
      <app-illustration [name]="illustration" [size]="compact ? 132 : 172"></app-illustration>
      <h3>{{ title }}</h3>
      <p *ngIf="message">{{ message }}</p>
      <div class="actions"><ng-content></ng-content></div>
    </div>
  `,
  styles: [`
    .empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 10vh 32px 32px; }
    .empty.compact { padding: 24px 16px; }
    h3 { margin-top: 20px; font-size: 20px; font-weight: 700; }
    .compact h3 { margin-top: 12px; font-size: 17px; }
    p { max-width: 300px; margin-top: 8px; font-size: 14px; line-height: 1.55; color: var(--app-text-secondary); }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 20px; }
    .actions:empty { display: none; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  @Input() illustration: IllustrationName = 'cart';
  @Input() title = '';
  @Input() message?: string;
  @Input() compact = false;
}
