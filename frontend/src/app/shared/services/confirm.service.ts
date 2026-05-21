import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'primary';
}

export interface ConfirmState extends ConfirmOptions {
  resolve?: (value: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly state = signal<ConfirmState | null>(null);

  open(options: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
      this.state.set({
        ...options,
        confirmText: options.confirmText ?? 'Confirm',
        cancelText: options.cancelText ?? 'Cancel',
        variant: options.variant ?? 'primary',
        resolve,
      });
    });
  }

  confirm(): void {
    const current = this.state();
    current?.resolve?.(true);
    this.state.set(null);
  }

  cancel(): void {
    const current = this.state();
    current?.resolve?.(false);
    this.state.set(null);
  }
}
