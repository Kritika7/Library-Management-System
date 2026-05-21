import { Injectable, inject } from '@angular/core';
import { ToastService } from '../../shared/services/toast.service';

@Injectable({ providedIn: 'root' })
export class AlertService {
  private readonly toast = inject(ToastService);

  showSuccess(text: string): void {
    this.toast.success(text);
  }

  showError(text: string): void {
    this.toast.error(text);
  }

  clear(): void {}
}
