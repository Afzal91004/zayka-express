import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

/** Thin wrapper over Capacitor Preferences (localStorage on web). */
@Injectable({
  providedIn: 'root'
})
export class StorageService {

  setStorage(key: string, value: string) {
    return Preferences.set({ key, value });
  }

  getStorage(key: string) {
    return Preferences.get({ key });
  }

  removeStorage(key: string) {
    return Preferences.remove({ key });
  }

  clearStorage() {
    return Preferences.clear();
  }

  async getJSON<T>(key: string): Promise<T | null> {
    const { value } = await Preferences.get({ key });
    if (!value) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }

  setJSON(key: string, value: unknown) {
    return Preferences.set({ key, value: JSON.stringify(value) });
  }
}
