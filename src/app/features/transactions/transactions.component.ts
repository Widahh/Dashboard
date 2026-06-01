import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CurrencyPipe, DecimalPipe, UpperCasePipe } from '@angular/common';
import { CryptoService } from '../dashboard/services/crypto.service';
import { CardComponent } from '../../shared/components/card/card.component';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';
import { CryptoAsset } from '../dashboard/models/crypto.model';

type SortField = 'market_cap_rank' | 'name' | 'current_price' | 'price_change_percentage_24h' | 'market_cap' | 'total_volume';
type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CardComponent, SpinnerComponent, CurrencyPipe, DecimalPipe, UpperCasePipe],
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionsComponent {
  readonly crypto = inject(CryptoService);

  readonly searchTerm = signal('');
  readonly sortField = signal<SortField>('market_cap_rank');
  readonly sortDirection = signal<SortDirection>('asc');

  readonly filteredAssets = computed(() => {
    const term = this.searchTerm().toLowerCase();
    let data = this.crypto.assets();

    // Filter
    if (term) {
      data = data.filter(
        (a) =>
          a.name.toLowerCase().includes(term) ||
          a.symbol.toLowerCase().includes(term)
      );
    }

    // Sort
    const field = this.sortField();
    const dir = this.sortDirection() === 'asc' ? 1 : -1;

    return [...data].sort((a, b) => {
      if (field === 'name') {
        return a.name.localeCompare(b.name) * dir;
      }
      const aVal = (a[field] as number) ?? 0;
      const bVal = (b[field] as number) ?? 0;
      return (aVal - bVal) * dir;
    });
  });

  readonly totalResults = computed(() => this.filteredAssets().length);

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  toggleSort(field: SortField): void {
    if (this.sortField() === field) {
      this.sortDirection.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
  }

  formatLargeNumber(value: number): string {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return `$${value.toFixed(2)}`;
  }
}
