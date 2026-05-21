import { DatePipe, NgClass } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MemberService } from '../../../core/services/member.service';
import { AlertService } from '../../../core/services/alert.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { Member } from '../../../core/models/member.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonTableComponent } from '../../../shared/components/skeleton-table/skeleton-table.component';
import { PaginationControlsComponent } from '../../../shared/components/pagination-controls/pagination-controls.component';
import { MemberFormPanelComponent } from '../components/member-form-panel/member-form-panel.component';
import { paginate, sortBy, totalPages, SortDirection } from '../../../shared/utils/pagination.util';

@Component({
  selector: 'app-member-list',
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
    MemberFormPanelComponent,
  ],
  templateUrl: './member-list.component.html',
})
export class MemberListComponent implements OnInit {
  private readonly memberService = inject(MemberService);
  private readonly alert = inject(AlertService);
  private readonly confirm = inject(ConfirmService);

  readonly members = signal<Member[]>([]);
  readonly loading = signal(true);
  readonly searchQuery = signal('');
  readonly statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  readonly sortKey = signal<keyof Member>('name');
  readonly sortDir = signal<SortDirection>('asc');
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly editingMember = signal<Member | null>(null);
  readonly panelOpen = signal(false);

  readonly filtered = computed(() => {
    let list = this.members();
    const q = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();
    if (q) {
      list = list.filter(
        (m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)
      );
    }
    if (status !== 'ALL') {
      list = list.filter((m) => m.status === status);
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
    this.memberService
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.members.set(data),
      });
  }

  toggleSort(key: keyof Member): void {
    if (this.sortKey() === key) {
      this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
    this.page.set(1);
  }

  sortIcon(key: keyof Member): string {
    if (this.sortKey() !== key) return 'bi-arrow-down-up text-muted opacity-50';
    return this.sortDir() === 'asc' ? 'bi-sort-down' : 'bi-sort-up';
  }

  openCreate(): void {
    this.editingMember.set(null);
    this.openPanel();
  }

  openEdit(member: Member): void {
    this.editingMember.set(member);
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

  async deactivate(member: Member): Promise<void> {
    const ok = await this.confirm.open({
      title: 'Deactivate member',
      message: `Deactivate ${member.name}? They will not be able to borrow books.`,
      confirmText: 'Deactivate',
      variant: 'danger',
    });
    if (!ok) return;
    this.memberService.deactivate(member.id).subscribe({
      next: () => {
        this.alert.showSuccess('Member deactivated');
        this.load();
      },
    });
  }

}
