import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  inject,
  signal,
} from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  readonly sidebarCollapsed = input(false);
  readonly toggleSidebar = output<void>();

  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  readonly showUserMenu = signal(false);

  readonly userInitials = this.authService.userInitials;
  readonly userName = this.authService.userName;
  readonly userRole = this.authService.userRole;

  private readonly routeTitle$ = this.router.events.pipe(
    filter((e) => e instanceof NavigationEnd),
    map((e) => {
      const url = (e as NavigationEnd).urlAfterRedirects;
      const titles: Record<string, string> = {
        '/dashboard': 'Dashboard',
        '/transactions': 'Mercados',
        '/settings': 'Ajustes',
      };
      return titles[url] ?? 'Dashboard';
    })
  );

  readonly pageTitle = toSignal(this.routeTitle$, { initialValue: 'Dashboard' });

  toggleUserMenu(): void {
    this.showUserMenu.update((v) => !v);
  }
}
