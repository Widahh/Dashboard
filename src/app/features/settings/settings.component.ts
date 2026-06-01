import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
} from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { CardComponent } from '../../shared/components/card/card.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CardComponent],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  readonly auth = inject(AuthService);

  readonly notifications = signal(true);
  readonly priceAlerts = signal(true);
  readonly autoRefresh = signal(true);
  readonly refreshInterval = signal(30);
  readonly currency = signal('USD');

  toggleNotifications(): void {
    this.notifications.update((v) => !v);
  }

  togglePriceAlerts(): void {
    this.priceAlerts.update((v) => !v);
  }

  toggleAutoRefresh(): void {
    this.autoRefresh.update((v) => !v);
  }

  setCurrency(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.currency.set(select.value);
  }

  setRefreshInterval(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.refreshInterval.set(parseInt(select.value, 10));
  }
}
