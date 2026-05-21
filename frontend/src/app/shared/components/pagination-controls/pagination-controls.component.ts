import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination-controls',
  standalone: true,
  templateUrl: './pagination-controls.component.html',
})
export class PaginationControlsComponent {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly totalItems = input.required<number>();
  readonly pageSize = input.required<number>();

  readonly pageChange = output<number>();

  pages(): number[] {
    const total = this.totalPages();
    const current = this.page();
    const window = 2;
    const start = Math.max(1, current - window);
    const end = Math.min(total, current + window);
    const result: number[] = [];
    for (let i = start; i <= end; i++) {
      result.push(i);
    }
    return result;
  }

  fromItem(): number {
    return (this.page() - 1) * this.pageSize() + 1;
  }

  toItem(): number {
    return Math.min(this.page() * this.pageSize(), this.totalItems());
  }
}
