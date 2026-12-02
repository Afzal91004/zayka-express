import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StorageService } from '../storage/storage.service';

const FAV_KEY = 'favourites';

/** Favourite restaurant ids. */
@Injectable({
  providedIn: 'root'
})
export class FavouritesService {

  private readonly _ids = new BehaviorSubject<string[]>([]);
  private loading: Promise<void> | null = null;

  readonly ids$ = this._ids.asObservable();

  constructor(private storage: StorageService) {
    this.load();
  }

  load(): Promise<void> {
    if (!this.loading) {
      this.loading = (async () => {
        const stored = await this.storage.getJSON<string[]>(FAV_KEY);
        this._ids.next(Array.isArray(stored) ? stored : []);
      })();
    }
    return this.loading;
  }

  isFavourite(id: string): boolean {
    return this._ids.value.includes(id);
  }

  /** Returns the new state. */
  toggle(id: string): boolean {
    const ids = this._ids.value;
    const next = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id];
    this._ids.next(next);
    this.storage.setJSON(FAV_KEY, next);
    return next.includes(id);
  }
}
