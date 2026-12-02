import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Offer } from 'src/app/models/user.model';

/** Promotional card: solid tonal surface, copy on the left, circular food photo on the right. */
@Component({
  selector: 'app-offer-card',
  template: `
    <article class="offer pressable" [ngClass]="offer?.tone" (click)="cta.emit(offer)" role="button" tabindex="0"
             (keydown.enter)="cta.emit(offer)">
      <div class="copy">
        <span class="code">Use {{ offer?.code }}</span>
        <h3>{{ offer?.title }}</h3>
        <p>{{ offer?.subtitle }}</p>
        <span class="cta">{{ offer?.cta }} <ion-icon name="arrow-forward" aria-hidden="true"></ion-icon></span>
      </div>
      <div class="photo">
        <img [src]="offer?.image" alt="" loading="lazy" />
      </div>
    </article>
  `,
  styles: [`
    :host { display: block; }
    .offer {
      position: relative; display: flex; align-items: center; gap: 8px; height: 168px; padding: 18px 0 18px 18px;
      border-radius: var(--app-radius-lg); overflow: hidden;
    }
    .copy { position: relative; z-index: 1; flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; }
    .code { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.75; }
    h3 { margin-top: 6px; font-size: 26px; font-weight: 800; letter-spacing: -0.03em; color: inherit; }
    p { margin-top: 2px; font-size: 13px; line-height: 1.4; opacity: 0.85; }
    .cta {
      display: inline-flex; align-items: center; gap: 4px; margin-top: 14px; height: 32px; padding: 0 12px;
      border-radius: 999px; font-size: 13px; font-weight: 600;
    }
    .photo {
      flex-shrink: 0; width: 138px; height: 138px; margin-right: -26px; border-radius: 50%; overflow: hidden;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18);
    }
    .photo img { width: 100%; height: 100%; object-fit: cover; }

    .orange { background: var(--app-primary-soft); color: var(--app-text); }
    .orange h3 { color: var(--app-primary-dark); }
    .orange .cta { background: var(--app-primary); color: #fff; }

    .green { background: var(--app-success-soft); color: var(--app-text); }
    .green h3 { color: var(--app-success); }
    .green .cta { background: var(--app-success); color: #fff; }

    .ink { background: var(--app-text); color: #fff; }
    .ink .cta { background: #fff; color: var(--app-text); }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfferCardComponent {
  @Input() offer: Offer;
  @Output() cta = new EventEmitter<Offer>();
}
