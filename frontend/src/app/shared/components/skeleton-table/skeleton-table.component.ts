import { Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton-table',
  standalone: true,
  templateUrl: './skeleton-table.component.html',
})
export class SkeletonTableComponent {
  readonly rows = input(6);
  readonly cols = input(5);

  rowIndexes(): number[] {
    return Array.from({ length: this.rows() }, (_, i) => i);
  }

  colIndexes(): number[] {
    return Array.from({ length: this.cols() }, (_, i) => i);
  }
}
