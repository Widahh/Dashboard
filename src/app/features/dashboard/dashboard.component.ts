import {
  Component,
  ChangeDetectionStrategy,
  inject,
  viewChild,
  ElementRef,
  effect,
  computed,
} from '@angular/core';
import { CurrencyPipe, DecimalPipe, UpperCasePipe } from '@angular/common';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { CryptoService } from './services/crypto.service';
import { CardComponent } from '../../shared/components/card/card.component';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
  Legend
);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CardComponent, SpinnerComponent, CurrencyPipe, DecimalPipe, UpperCasePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  readonly crypto = inject(CryptoService);
  private chart: Chart | null = null;

  readonly chartCanvas = viewChild<ElementRef<HTMLCanvasElement>>('priceChart');

  readonly topAssets = computed(() => this.crypto.assets().slice(0, 10));

  readonly topGainerChange = computed(() => {
    const gainer = this.crypto.topGainer();
    return gainer?.price_change_percentage_24h ?? 0;
  });

  readonly selectedAssetName = computed(() => {
    const id = this.crypto.selectedAssetId();
    const asset = this.crypto.assets().find((a) => a.id === id);
    return asset?.name ?? 'Bitcoin';
  });

  readonly kpis = computed(() => [
    {
      label: 'Market Cap Total',
      value: this.crypto.totalMarketCap(),
      format: 'currency',
      icon: 'mcap',
      trend: null as number | null,
    },
    {
      label: 'Volumen 24h',
      value: this.crypto.totalVolume24h(),
      format: 'currency',
      icon: 'volume',
      trend: null as number | null,
    },
    {
      label: 'Bitcoin (BTC)',
      value: this.crypto.btcPrice(),
      format: 'currency',
      icon: 'btc',
      trend: this.crypto.btcChange(),
    },
    {
      label: 'Top Gainer',
      value: this.topGainerChange(),
      format: 'percent',
      icon: 'gainer',
      trend: this.topGainerChange(),
      subtitle: this.crypto.topGainer()?.name ?? '-',
    },
  ]);

  constructor() {
    effect(() => {
      const canvas = this.chartCanvas();
      const history = this.crypto.history();

      if (!canvas || !history.length) return;

      const labels = history
        .filter((_, i) => i % 3 === 0) // sample every 3rd point for cleaner chart
        .map((p) => {
          const d = new Date(p.time);
          return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
        });
      const prices = history
        .filter((_, i) => i % 3 === 0)
        .map((p) => p.price);

      if (this.chart) {
        this.chart.data.labels = labels;
        this.chart.data.datasets[0].data = prices;
        this.chart.update('none');
      } else {
        const ctx = canvas.nativeElement.getContext('2d')!;
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
        gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');

        this.chart = new Chart(ctx, {
          type: 'line',
          data: {
            labels,
            datasets: [
              {
                data: prices,
                borderColor: '#6366f1',
                backgroundColor: gradient,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: '#6366f1',
                pointHoverBorderColor: '#fff',
                pointHoverBorderWidth: 2,
                borderWidth: 2.5,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
              intersect: false,
              mode: 'index',
            },
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: 'rgba(15, 19, 40, 0.95)',
                titleColor: '#8892b0',
                bodyColor: '#f1f5f9',
                borderColor: 'rgba(99, 102, 241, 0.3)',
                borderWidth: 1,
                cornerRadius: 8,
                padding: 12,
                bodyFont: { family: 'Inter', size: 14, weight: 600 },
                titleFont: { family: 'Inter', size: 11 },
                callbacks: {
                  label: (ctx) => {
                    const val = ctx.parsed.y ?? 0;
                    return `$ ${val.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`;
                  },
                },
              },
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: {
                  color: '#5a6380',
                  font: { family: 'Inter', size: 11 },
                  maxTicksLimit: 12,
                },
                border: { display: false },
              },
              y: {
                grid: { color: 'rgba(99, 102, 241, 0.06)' },
                ticks: {
                  color: '#5a6380',
                  font: { family: 'Inter', size: 11 },
                  callback: (value) =>
                    `$${Number(value).toLocaleString('en-US', {
                      notation: 'compact',
                    })}`,
                },
                border: { display: false },
              },
            },
          },
        });
      }
    });
  }

  formatLargeNumber(value: number): string {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return `$${value.toFixed(2)}`;
  }

  onAssetClick(assetId: string): void {
    this.crypto.selectAsset(assetId);
  }
}
