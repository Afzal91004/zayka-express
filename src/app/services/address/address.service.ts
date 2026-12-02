import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, map } from 'rxjs';
import { SEED_ADDRESSES } from 'src/app/data/mock-data';
import { Address } from 'src/app/models/address.model';
import { StorageService } from '../storage/storage.service';

const ADDRESSES_KEY = 'addresses';
const SELECTED_KEY = 'selectedAddress';

export type AddressInput = Omit<Address, 'id' | 'isDefault'>;

/** Saved addresses plus the address currently chosen for delivery. */
@Injectable({
  providedIn: 'root'
})
export class AddressService {

  private readonly _addresses = new BehaviorSubject<Address[]>([]);
  private readonly _selectedId = new BehaviorSubject<string | null>(null);
  private loading: Promise<void> | null = null;

  readonly addresses$ = this._addresses.asObservable();

  /** The delivery address: explicit selection, else the default, else the first. */
  readonly selected$ = combineLatest([this._addresses, this._selectedId]).pipe(
    map(([list, id]) => list.find(a => a.id === id) || list.find(a => a.isDefault) || list[0] || null),
  );

  /** Backwards-compatible alias. */
  get addresses() {
    return this.addresses$;
  }

  constructor(private storage: StorageService) { }

  load(): Promise<void> {
    if (!this.loading) {
      this.loading = (async () => {
        const stored = await this.storage.getJSON<Address[]>(ADDRESSES_KEY);
        const selected = await this.storage.getJSON<string>(SELECTED_KEY);
        const list = Array.isArray(stored) && (stored.length === 0 || stored[0]?.type) ? stored : SEED_ADDRESSES;
        this._addresses.next(list);
        this._selectedId.next(selected);
        if (!stored) this.persist();
      })();
    }
    return this.loading;
  }

  /** Kept for existing callers. */
  getAddresses() {
    return this.load();
  }

  getById(id: string): Address | undefined {
    return this._addresses.value.find(a => a.id === id);
  }

  add(input: AddressInput): Address {
    const list = this._addresses.value;
    const address: Address = { ...input, id: 'addr-' + Date.now(), isDefault: list.length === 0 };
    this._addresses.next([...list, address]);
    this.persist();
    return address;
  }

  update(id: string, input: AddressInput) {
    this._addresses.next(this._addresses.value.map(a => (a.id === id ? { ...a, ...input, id } : a)));
    this.persist();
  }

  delete(id: string) {
    const removed = this.getById(id);
    let list = this._addresses.value.filter(a => a.id !== id);
    if (removed?.isDefault && list.length) {
      list = list.map((a, i) => ({ ...a, isDefault: i === 0 }));
    }
    this._addresses.next(list);
    if (this._selectedId.value === id) this.select(null);
    this.persist();
  }

  setDefault(id: string) {
    this._addresses.next(this._addresses.value.map(a => ({ ...a, isDefault: a.id === id })));
    this.persist();
  }

  /** Choose the address used for delivery (does not change the default). */
  select(id: string | null) {
    this._selectedId.next(id);
    if (id) this.storage.setJSON(SELECTED_KEY, id);
    else this.storage.removeStorage(SELECTED_KEY);
  }

  reset() {
    this.loading = null;
    this._addresses.next([]);
    this._selectedId.next(null);
  }

  private persist() {
    this.storage.setJSON(ADDRESSES_KEY, this._addresses.value);
  }
}
