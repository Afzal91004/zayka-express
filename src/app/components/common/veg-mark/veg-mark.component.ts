import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** FSSAI-style vegetarian / non-vegetarian indicator. */
@Component({
  selector: 'app-veg-mark',
  template: `<span class="mark" [class.non-veg]="!veg" role="img" [attr.aria-label]="veg ? 'Vegetarian' : 'Non-vegetarian'"></span>`,
  styles: [`
    :host { display: inline-flex; vertical-align: middle; }
    .mark {
      display: inline-flex; align-items: center; justify-content: center;
      width: 14px; height: 14px; border: 1.5px solid var(--app-success); border-radius: 3px;
    }
    .mark::after { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--app-success); }
    .mark.non-veg { border-color: #c0392b; }
    .mark.non-veg::after {
      width: 0; height: 0; border-radius: 0; background: transparent;
      border-left: 3.5px solid transparent; border-right: 3.5px solid transparent; border-bottom: 6px solid #c0392b;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VegMarkComponent {
  @Input() veg = true;
}
