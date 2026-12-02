import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type IllustrationName =
  | 'cart' | 'search' | 'no-results' | 'orders' | 'success'
  | 'location' | 'error' | 'favourites' | 'cooking' | 'scooter';

/**
 * Original, minimal two-tone vector illustrations used by empty states and
 * order milestones. Palette: ink #191B23, orange #F0522D, soft #FFF0EA.
 */
@Component({
  selector: 'app-illustration',
  templateUrl: './illustration.component.html',
  styleUrls: ['./illustration.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IllustrationComponent {
  @Input() name: IllustrationName = 'cart';
  @Input() size = 168;
}
