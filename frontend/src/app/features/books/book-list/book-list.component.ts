import { DatePipe, NgClass } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { BookService } from '../../../core/services/book.service';
import { AlertService } from '../../../core/services/alert.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { Book } from '../../../core/models/book.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent, BadgeVariant } from '../../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonTableComponent } from '../../../shared/components/skeleton-table/skeleton-table.component';
import { PaginationControlsComponent } from '../../../shared/components/pagination-controls/pagination-controls.component';
import { BookFormPanelComponent } from '../components/book-form-panel/book-form-panel.component';
import { paginate, sortBy, totalPages, SortDirection } from '../../../shared/utils/pagination.util';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    DatePipe,
    NgClass,
    PageHeaderComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    SkeletonTableComponent,
    PaginationControlsComponent,
    BookFormPanelComponent,
  ],
  templateUrl: './book-list.component.html',
})
export class BookListComponent implements OnInit {
  private readonly bookService = inject(BookService);
  private readonly alert = inject(AlertService);
  private readonly confirm = inject(ConfirmService);

  readonly books = signal<Book[]>([]);
  readonly loading = signal(true);
  readonly searchQuery = signal('');
  readonly categoryFilter = signal('');
  readonly sortKey = signal<keyof Book>('title');
  readonly sortDir = signal<SortDirection>('asc');
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly editingBook = signal<Book | null>(null);
  readonly panelOpen = signal(false);

  readonly categories = computed(() => {
    const set = new Set<string>();
    this.books().forEach((b) => b.category && set.add(b.category));
    return [...set].sort();
  });

  readonly filtered = computed(() => {
    let list = this.books();
    const q = this.searchQuery().trim().toLowerCase();
    const cat = this.categoryFilter();
    if (q) {
      list = list.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.isbn.toLowerCase().includes(q)
      );
    }
    if (cat) {
      list = list.filter((b) => b.category === cat);
    }
    return sortBy(list, this.sortKey(), this.sortDir());
  });

  readonly paged = computed(() => paginate(this.filtered(), this.page(), this.pageSize()));
  readonly totalPagesCount = computed(() => totalPages(this.filtered().length, this.pageSize()));

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    const q = this.searchQuery().trim() || undefined;
    this.bookService
      .getAll(q)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.books.set(data),
      });
  }

  toggleSort(key: keyof Book): void {
    if (this.sortKey() === key) {
      this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
    this.page.set(1);
  }

  sortIcon(key: keyof Book): string {
    if (this.sortKey() !== key) return 'bi-arrow-down-up text-muted opacity-50';
    return this.sortDir() === 'asc' ? 'bi-sort-down' : 'bi-sort-up';
  }

  availabilityVariant(book: Book): BadgeVariant {
    if (book.availableCopies === 0) return 'danger';
    if (book.availableCopies < book.totalCopies) return 'warning';
    return 'success';
  }

  availabilityLabel(book: Book): string {
    if (book.availableCopies === 0) return 'Out of stock';
    if (book.availableCopies < book.totalCopies) return 'Partially available';
    return 'Available';
  }

  openCreate(): void {
    this.editingBook.set(null);
    this.openPanel();
  }

  openEdit(book: Book): void {
    this.editingBook.set(book);
    this.openPanel();
  }

  closePanel(): void {
    this.panelOpen.set(false);
    document.body.classList.remove('side-panel-open');
  }

  onSaved(): void {
    this.closePanel();
    this.load();
  }

  private openPanel(): void {
    this.panelOpen.set(true);
    document.body.classList.add('side-panel-open');
  }

  async deleteBook(book: Book): Promise<void> {
    const ok = await this.confirm.open({
      title: 'Delete book',
      message: `Remove "${book.title}" from the catalog? This cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    this.bookService.delete(book.id).subscribe({
      next: () => {
        this.alert.showSuccess('Book deleted');
        this.load();
      },
    });
  }

}
