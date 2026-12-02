import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SEED_USER } from 'src/app/data/mock-data';
import { User } from 'src/app/models/user.model';
import { StorageService } from '../storage/storage.service';

const USER_KEY = 'user';

/** Profile of the signed-in user (stored locally until an auth backend exists). */
@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly _user = new BehaviorSubject<User | null>(null);
  private loading: Promise<void> | null = null;

  readonly user$ = this._user.asObservable();

  get snapshot(): User | null {
    return this._user.value;
  }

  constructor(private storage: StorageService) { }

  load(): Promise<void> {
    if (!this.loading) {
      this.loading = (async () => {
        const stored = await this.storage.getJSON<User>(USER_KEY);
        this._user.next(stored?.name ? stored : { ...SEED_USER });
      })();
    }
    return this.loading;
  }

  async update(changes: Partial<User>) {
    await this.load();
    const user = { ...this._user.value, ...changes } as User;
    this._user.next(user);
    await this.storage.setJSON(USER_KEY, user);
  }
}

export function initialsOf(name?: string): string {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.charAt(0) || '';
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
  return (first + last).toUpperCase();
}
