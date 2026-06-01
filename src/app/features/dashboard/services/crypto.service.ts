import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import {
  CryptoAsset,
  MarketChartResponse,
  PriceHistoryPoint,
} from '../models/crypto.model';

@Injectable({ providedIn: 'root' })
export class CryptoService {
  private readonly http = inject(HttpClient);
  private readonly BASE_URL = 'https://api.coingecko.com/api/v3';

  // ---- Assets Resource ----
  readonly assetsResource = rxResource({
    loader: () =>
      this.http.get<CryptoAsset[]>(
        `${this.BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false`
      ),
  });

  readonly assets = computed<CryptoAsset[]>(
    () => this.assetsResource.value() ?? []
  );
  readonly isLoading = this.assetsResource.isLoading;
  readonly error = this.assetsResource.error;

  // ---- History Resource (reactive to selectedAssetId) ----
  readonly selectedAssetId = signal<string>('bitcoin');

  readonly historyResource = rxResource({
    request: () => this.selectedAssetId(),
    loader: ({ request: assetId }) =>
      this.http
        .get<MarketChartResponse>(
          `${this.BASE_URL}/coins/${assetId}/market_chart?vs_currency=usd&days=1`
        )
        .pipe(
          map((res): PriceHistoryPoint[] =>
            res.prices.map(([time, price]) => ({ time, price }))
          )
        ),
  });

  readonly history = computed<PriceHistoryPoint[]>(
    () => this.historyResource.value() ?? []
  );
  readonly historyLoading = this.historyResource.isLoading;

  // ---- Computed KPIs ----
  readonly totalMarketCap = computed(() =>
    this.assets().reduce((sum, a) => sum + (a.market_cap ?? 0), 0)
  );

  readonly totalVolume24h = computed(() =>
    this.assets().reduce((sum, a) => sum + (a.total_volume ?? 0), 0)
  );

  readonly btcPrice = computed(() => {
    const btc = this.assets().find((a) => a.id === 'bitcoin');
    return btc?.current_price ?? 0;
  });

  readonly btcChange = computed(() => {
    const btc = this.assets().find((a) => a.id === 'bitcoin');
    return btc?.price_change_percentage_24h ?? 0;
  });

  readonly topGainer = computed(() => {
    const data = this.assets();
    if (!data.length) return null;
    return data.reduce((best, asset) =>
      (asset.price_change_percentage_24h ?? 0) >
      (best.price_change_percentage_24h ?? 0)
        ? asset
        : best
    );
  });

  readonly dominanceBtc = computed(() => {
    const btc = this.assets().find((a) => a.id === 'bitcoin');
    const totalMcap = this.totalMarketCap();
    if (!btc || !totalMcap) return 0;
    return (btc.market_cap / totalMcap) * 100;
  });

  // ---- Actions ----
  selectAsset(id: string): void {
    this.selectedAssetId.set(id);
  }

  reload(): void {
    this.assetsResource.reload();
  }
}
