import { Injectable, signal } from '@angular/core';

export interface AppError {
  message: string;
  status?: number;
  timestamp: Date;
}

@Injectable({ providedIn: 'root' })
export class ErrorHandlerService {
  private readonly _lastError = signal<AppError | null>(null);
  readonly lastError = this._lastError.asReadonly();

  handleError(error: unknown): void {
    const err = error as Record<string, unknown> | null;
    const nested = err?.['error'] as Record<string, unknown> | null;

    const appError: AppError = {
      message:
        (nested?.['message'] as string) ??
        (err?.['message'] as string) ??
        'An unexpected error occurred',
      status: err?.['status'] as number | undefined,
      timestamp: new Date(),
    };

    this._lastError.set(appError);
    console.error('[CryptoDash Error]', appError);
  }

  clearError(): void {
    this._lastError.set(null);
  }
}
