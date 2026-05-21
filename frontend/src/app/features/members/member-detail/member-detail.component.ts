import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MemberService } from '../../../core/services/member.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { Member } from '../../../core/models/member.model';
import { Transaction } from '../../../core/models/transaction.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { SkeletonTableComponent } from '../../../shared/components/skeleton-table/skeleton-table.component';

@Component({
  selector: 'app-member-detail',
  standalone: true,
  imports: [RouterLink, DatePipe, PageHeaderComponent, StatusBadgeComponent, SkeletonTableComponent],
  templateUrl: './member-detail.component.html',
})
export class MemberDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly memberService = inject(MemberService);
  private readonly transactionService = inject(TransactionService);

  readonly member = signal<Member | null>(null);
  readonly history = signal<Transaction[]>([]);
  readonly loading = signal(true);

  readonly openLoans = computed(() =>
    this.history().filter((t) => t.status === 'ISSUED' || t.status === 'OVERDUE')
  );

  readonly returnedCount = computed(() => this.history().filter((t) => t.status === 'RETURNED').length);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.memberService
      .getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (m) => {
          this.member.set(m);
          this.transactionService.getHistory(m.id).subscribe((h) => this.history.set(h));
        },
      });
  }
}
