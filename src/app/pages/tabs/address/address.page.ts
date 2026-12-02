import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, combineLatest } from 'rxjs';
import { Address } from 'src/app/models/address.model';
import { AddressService } from 'src/app/services/address/address.service';
import { GlobalService } from 'src/app/services/global/global.service';

@Component({
  selector: 'app-address',
  templateUrl: './address.page.html',
  styleUrls: ['./address.page.scss'],
})
export class AddressPage implements OnInit, OnDestroy {

  addresses: Address[] = [];
  selectedId: string | null = null;
  isLoading = true;
  private sub: Subscription;

  constructor(
    private global: GlobalService,
    private addressService: AddressService,
    private router: Router,
  ) { }

  async ngOnInit() {
    this.sub = combineLatest([this.addressService.addresses$, this.addressService.selected$]).subscribe(([list, selected]) => {
      // Default first, then the rest in saved order.
      this.addresses = [...list].sort((a, b) => Number(!!b.isDefault) - Number(!!a.isDefault));
      this.selectedId = selected?.id || null;
    });
    await this.addressService.load();
    this.isLoading = false;
  }

  icon(address: Address) {
    return this.global.getIcon(address.type);
  }

  add() {
    this.router.navigate(['/', 'tabs', 'address', 'edit-address']);
  }

  edit(address: Address) {
    this.router.navigate(['/', 'tabs', 'address', 'edit-address'], { queryParams: { id: address.id } });
  }

  setDefault(address: Address) {
    this.addressService.setDefault(address.id);
    this.global.toast(`${address.title} is now your default address`);
  }

  async remove(address: Address) {
    const ok = await this.global.confirm('Delete address?', `“${address.title}” will be removed from your saved addresses.`, 'Delete', true);
    if (!ok) return;
    this.addressService.delete(address.id);
    this.global.toast('Address deleted', 'trash-outline');
  }

  trackById(_: number, a: Address) {
    return a.id;
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}
