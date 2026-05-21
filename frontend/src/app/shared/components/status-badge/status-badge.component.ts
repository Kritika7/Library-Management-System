import { NgClass } from '@angular/common';
import { Component, computed, input } from '@angular/core';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'secondary' | 'primary' | 'info';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [NgClass],
  template: `<span class="badge-status" [ngClass]="classes()">{{ label() }}</span>`,
})
export class StatusBadgeComponent {
  readonly label = input.required<string>();
  readonly variant = input<BadgeVariant>('secondary');

  readonly classes = computed(() => {
    const v = this.variant();
    return {
      'bg-success-subtle text-success-emphasis border border-success-subtle': v === 'success',
      'bg-warning-subtle text-warning-emphasis border border-warning-subtle': v === 'warning',
      'bg-danger-subtle text-danger-emphasis border border-danger-subtle': v === 'danger',
      'bg-primary-subtle text-primary-emphasis border border-primary-subtle': v === 'primary',
      'bg-info-subtle text-info-emphasis border border-info-subtle': v === 'info',
      'bg-light text-secondary border': v === 'secondary',
    };
  });
}
