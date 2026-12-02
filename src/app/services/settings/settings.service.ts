import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StorageService } from '../storage/storage.service';

const SETTINGS_KEY = 'settings';

export interface AppSettings {
  orderUpdates: boolean;
  offers: boolean;
  /** Start every restaurant menu with "Veg only" switched on. */
  vegByDefault: boolean;
}

const DEFAULTS: AppSettings = { orderUpdates: true, offers: false, vegByDefault: false };

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private readonly _settings = new BehaviorSubject<AppSettings>(DEFAULTS);
  readonly settings$ = this._settings.asObservable();

  constructor(private storage: StorageService) {
    this.storage.getJSON<AppSettings>(SETTINGS_KEY).then(s => this._settings.next({ ...DEFAULTS, ...(s || {}) }));
  }

  get snapshot() {
    return this._settings.value;
  }

  update(changes: Partial<AppSettings>) {
    const next = { ...this._settings.value, ...changes };
    this._settings.next(next);
    this.storage.setJSON(SETTINGS_KEY, next);
  }
}
