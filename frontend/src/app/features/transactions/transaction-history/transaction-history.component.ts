import { DatePipe, NgClass } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { TransactionService } from '../../../core/services/transaction.service';
import { MemberService } from '../../../core/services/member.service';
import { BookService } from '../../../core/services/book.service';
import { Transaction } from '../../../core/models/transaction.model';
import { Member } from '../../../core/models/member.model';
import { Book } from '../../../core/models/book.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { SkeletonTableComponent } from '../../../shared/components/skeleton-table/skeleton-table.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PaginationControlsComponent } from '../../../shared/components/pagination-controls/pagination-controls.component';
import { paginate, sortBy, totalPages, SortDirection } from '../../../shared/utils/pagination.util';

@Component({
  selector: 'app-transaction-history',
  standalone: true,
  imports: [
    FormsModule,
    DatePipe,
    NgClass,
    PageHeaderComponent,
    StatusBadgeComponent,
    SkeletonTableComponent,
    EmptyStateComponent,
    PaginationControlsComponent,
  ],
  templateUrl: './transaction-history.component.html',
})
export class TransactionHistoryComponent implements OnInit {
  private readonly transactionService = inject(TransactionService);
  private readonly memberService = inject(MemberService);
  private readonly bookService = inject(BookService);

  readonly transactions = signal<Transaction[]>([]);
  readonly members = signal<Member[]>([]);
  readonly books = signal<Book[]>([]);
  readonly loading = signal(true);

  memberId?: number;
  bookId?: number;
  statusFilter = 'ALL';
  readonly sortKey = signal<keyof Transaction>('issuedAt');
  readonly sortDir = signal<SortDirection>('desc');
  readonly page = signal(1);
  readonly pageSize = signal(12);

  readonly filtered = computed(() => {
    let list = this.transactions();
    if (this.statusFilter !== 'ALL') {
      list = list.filter((t) => t.status === this.statusFilter);
    }
    return sortBy(list, this.sortKey(), this.sortDir());
  });

  readonly paged = computed(() => paginate(this.filtered(), this.page(), this.pageSize()));
  readonly totalPagesCount = computed(() => totalPages(this.filtered().length, this.pageSize()));

  ngOnInit(): void {
    this.memberService.getAll().subscribe((m) => this.members.set(m));
    this.bookService.getAll().subscribe((b) => this.books.set(b));
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.transactionService
      .getHistory(this.memberId, this.bookId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => {
          this.transactions.set(data);
          this.page.set(1);
        },
      });
  }

  toggleSort(key: keyof Transaction): void {
    if (this.sortKey() === key) {
      this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('desc');
    }
  }

  sortIcon(key: keyof Transaction): string {
    if (this.sortKey() !== key) return 'bi-arrow-down-up text-muted opacity-50';
    return this.sortDir() === 'asc' ? 'bi-sort-down' : 'bi-sort-up';
  }

  exportPlaceholder(): void {
    window.alert('Export will be available in a future release.');
  }
}
