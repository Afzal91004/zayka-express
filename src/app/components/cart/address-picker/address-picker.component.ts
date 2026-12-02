import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Router } from '@angular/router';
import { combineLatest, map } from 'rxjs';
import { Address } from 'src/app/models/address.model';
import { AddressService } from 'src/app/services/address/address.service';
import { GlobalService } from 'src/app/services/global/global.service';

/** Bottom sheet to choose the delivery address. */
@Component({
  selector: 'app-address-picker',
  template: `
    <div class="sheet">
      <header>
        <h2>Choose a delivery address</h2>
        <button type="button" class="icon-btn flat" (click)="close()" aria-label="Close"><ion-icon name="close"></ion-icon></button>
      </header>

      <div class="list" role="radiogroup" aria-label="Saved addresses">
        <button type="button" class="addr" *ngFor="let a of (vm$ | async)"
                role="radio" [attr.aria-checked]="a.selected" (click)="choose(a.address)">
          <span class="icon-bubble neutral"><ion-icon [name]="icon(a.address.type)"></ion-icon></span>
          <span class="text">
            <strong>{{ a.address.title }} <span class="app-badge neutral" *ngIf="a.address.isDefault">Default</span></strong>
            <span class="app-clamp-2">{{ a.address.house }}, {{ a.address.address }}</span>
          </span>
          <span class="radio-dot" [class.on]="a.selected"></span>
        </button>
      </div>

      <ion-button expand="block" fill="outline" color="primary" (click)="addNew()">
        <ion-icon slot="start" name="add"></ion-icon>
        Add a new address
      </ion-button>
    </div>
  `,
  styles: [`
    .sheet { padding: 20px var(--app-gutter) calc(20px + var(--ion-safe-area-bottom, 0px)); }
    header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
    h2 { font-size: 20px; font-weight: 800; }
    .list { margin-bottom: 16px; }
    .addr {
      all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 12px; width: 100%;
      padding: 14px 0; border-bottom: 1px solid var(--app-divider); cursor: pointer;
    }
    .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .text strong { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; }
    .text > span { font-size: 13px; color: var(--app-text-secondary); }
    ion-button { margin: 0; }
  `],
})
export class AddressPickerComponent {
  vm$ = combineLatest([this.addressService.addresses$, this.addressService.selected$]).pipe(
    map(([list, selected]) => list.map(address => ({ address, selected: address.id === selected?.id }))),
  );

  constructor(
    private modalCtrl: ModalController,
    private addressService: AddressService,
    private global: GlobalService,
    private router: Router,
  ) { }

  icon(type: string) {
    return this.global.getIcon(type);
  }

  choose(address: Address) {
    this.addressService.select(address.id);
    this.modalCtrl.dismiss(address, 'selected');
  }

  async addNew() {
    await this.modalCtrl.dismiss();
    this.router.navigate(['/', 'tabs', 'address', 'edit-address'], { queryParams: { select: 1 } });
  }

  close() {
    this.modalCtrl.dismiss();
  }
}
