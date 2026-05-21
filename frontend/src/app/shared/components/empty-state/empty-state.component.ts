import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  templateUrl: './empty-state.component.html',
})
export class EmptyStateComponent {
  readonly icon = input('bi-inbox');
  readonly title = input('No data found');
  readonly description = input('Try adjusting your search or filters.');
}
