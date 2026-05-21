import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { BookService } from '../../../core/services/book.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { Book } from '../../../core/models/book.model';
import { Transaction } from '../../../core/models/transaction.model';
import { StatusBadgeComponent, BadgeVariant } from '../../../shared/components/status-badge/status-badge.component';
import { SkeletonTableComponent } from '../../../shared/components/skeleton-table/skeleton-table.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    StatusBadgeComponent,
    SkeletonTableComponent,
    EmptyStateComponent,
  ],
  templateUrl: './book-detail.component.html',
})
export class BookDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly bookService = inject(BookService);
  private readonly transactionService = inject(TransactionService);

  readonly book = signal<Book | null>(null);
  readonly history = signal<Transaction[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.bookService
      .getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (b) => {
          this.book.set(b);
          this.transactionService.getHistory(undefined, b.id).subscribe((h) => this.history.set(h));
        },
      });
  }

  availabilityVariant(b: Book): BadgeVariant {
    if (b.availableCopies === 0) return 'danger';
    if (b.availableCopies < b.totalCopies) return 'warning';
    return 'success';
  }
}
