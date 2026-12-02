import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Loading placeholders that match the real layouts they stand in for. */
@Component({
  selector: 'app-skeletons',
  template: `
    <ng-container [ngSwitch]="type">
      <div *ngSwitchCase="'restaurant'" class="app-grid">
        <div class="card" *ngFor="let i of rows">
          <ion-skeleton-text animated class="cover"></ion-skeleton-text>
          <div class="body">
            <ion-skeleton-text animated style="width: 55%; height: 18px"></ion-skeleton-text>
            <ion-skeleton-text animated style="width: 75%; height: 13px"></ion-skeleton-text>
            <ion-skeleton-text animated style="width: 45%; height: 13px"></ion-skeleton-text>
          </div>
        </div>
      </div>

      <div *ngSwitchCase="'carousel'" class="carousel">
        <div class="mini" *ngFor="let i of rows">
          <ion-skeleton-text animated class="mini-cover"></ion-skeleton-text>
          <ion-skeleton-text animated style="width: 70%; height: 14px"></ion-skeleton-text>
          <ion-skeleton-text animated style="width: 50%; height: 12px"></ion-skeleton-text>
        </div>
      </div>

      <div *ngSwitchCase="'menu'" class="menu card">
        <div class="row" *ngFor="let i of rows">
          <div class="row-text">
            <ion-skeleton-text animated style="width: 14px; height: 14px"></ion-skeleton-text>
            <ion-skeleton-text animated style="width: 60%; height: 16px"></ion-skeleton-text>
            <ion-skeleton-text animated style="width: 25%; height: 14px"></ion-skeleton-text>
            <ion-skeleton-text animated style="width: 85%; height: 12px"></ion-skeleton-text>
          </div>
          <ion-skeleton-text animated class="thumb"></ion-skeleton-text>
        </div>
      </div>

      <div *ngSwitchCase="'list'" class="card">
        <div class="list-row" *ngFor="let i of rows">
          <ion-skeleton-text animated class="avatar"></ion-skeleton-text>
          <div class="row-text">
            <ion-skeleton-text animated style="width: 50%; height: 15px"></ion-skeleton-text>
            <ion-skeleton-text animated style="width: 80%; height: 12px"></ion-skeleton-text>
          </div>
        </div>
      </div>
    </ng-container>
  `,
  styles: [`
    :host { display: block; }
    .card { background: var(--app-surface); border-radius: var(--app-radius); overflow: hidden; box-shadow: var(--app-shadow-sm); }
    .cover { height: 172px; border-radius: 0; }
    .body { display: flex; flex-direction: column; gap: 8px; padding: 14px 16px 16px; }
    .carousel { display: flex; gap: 12px; overflow: hidden; }
    .mini { flex-shrink: 0; width: 220px; display: flex; flex-direction: column; gap: 8px; }
    .mini-cover { height: 132px; border-radius: var(--app-radius); }
    .menu { padding: 0 16px; }
    .row { display: flex; gap: 16px; padding: 18px 0; border-bottom: 1px solid var(--app-divider); }
    .row:last-child { border-bottom: 0; }
    .row-text { flex: 1; display: flex; flex-direction: column; gap: 8px; }
    .thumb { width: 112px; height: 104px; border-radius: var(--app-radius-sm); }
    .list-row { display: flex; align-items: center; gap: 12px; padding: 14px 16px; }
    .avatar { width: 44px; height: 44px; border-radius: var(--app-radius-sm); }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonsComponent {
  @Input() type: 'restaurant' | 'carousel' | 'menu' | 'list' = 'restaurant';
  @Input() set count(n: number) {
    this.rows = Array.from({ length: n }, (_, i) => i);
  }
  rows = [0, 1, 2];
}
