import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, finalize } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { BookService } from '../../core/services/book.service';
import { MemberService } from '../../core/services/member.service';
import { TransactionService } from '../../core/services/transaction.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { SkeletonTableComponent } from '../../shared/components/skeleton-table/skeleton-table.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { Transaction } from '../../core/models/transaction.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    PageHeaderComponent,
    StatCardComponent,
    SkeletonTableComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly bookService = inject(BookService);
  private readonly memberService = inject(MemberService);
  private readonly transactionService = inject(TransactionService);

  readonly loading = signal(true);
  readonly apiStatus = signal('Checking...');
  readonly totalBooks = signal(0);
  readonly availableCopies = signal(0);
  readonly totalMembers = signal(0);
  readonly activeMembers = signal(0);
  readonly openLoans = signal(0);
  readonly recentActivity = signal<Transaction[]>([]);

  ngOnInit(): void {
    this.api.get<{ status: string; service: string }>('/health').subscribe({
      next: (r) => this.apiStatus.set(`${r.service} · ${r.status}`),
      error: () => this.apiStatus.set('Unreachable'),
    });

    forkJoin({
      books: this.bookService.getAll(),
      members: this.memberService.getAll(),
      open: this.transactionService.getOpen(),
      history: this.transactionService.getHistory(),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ books, members, open, history }) => {
          this.totalBooks.set(books.length);
          this.availableCopies.set(books.reduce((s, b) => s + b.availableCopies, 0));
          this.totalMembers.set(members.length);
          this.activeMembers.set(members.filter((m) => m.status === 'ACTIVE').length);
          this.openLoans.set(open.length);
          this.recentActivity.set(history.slice(0, 6));
        },
      });
  }

  txVariant(status: string): 'primary' | 'success' | 'warning' | 'danger' | 'secondary' {
    if (status === 'OVERDUE') return 'danger';
    if (status === 'RETURNED') return 'success';
    if (status === 'ISSUED') return 'primary';
    return 'secondary';
  }
}
