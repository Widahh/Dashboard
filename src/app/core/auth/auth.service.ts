import { Injectable, signal, computed } from '@angular/core';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUser = signal<User | null>({
    id: '1',
    name: 'Alex Rivera',
    email: 'alex@cryptodash.io',
    role: 'Admin',
  });

  readonly user = this.currentUser.asReadonly();
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly userName = computed(() => this.currentUser()?.name ?? 'Guest');
  readonly userRole = computed(() => this.currentUser()?.role ?? '');

  readonly userInitials = computed(() => {
    const name = this.currentUser()?.name;
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  });

  login(email: string, _password: string): void {
    this.currentUser.set({
      id: '1',
      name: 'Alex Rivera',
      email,
      role: 'Admin',
    });
  }

  logout(): void {
    this.currentUser.set(null);
  }
}
