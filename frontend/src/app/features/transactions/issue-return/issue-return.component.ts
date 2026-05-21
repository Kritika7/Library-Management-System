import { DatePipe, NgClass } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, startWith } from 'rxjs';
import { BookService } from '../../../core/services/book.service';
import { MemberService } from '../../../core/services/member.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { AlertService } from '../../../core/services/alert.service';
import { ConfirmService } from '../../../shared/services/confirm.service';
import { Book } from '../../../core/models/book.model';
import { Member } from '../../../core/models/member.model';
import { Transaction } from '../../../core/models/transaction.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-issue-return',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DatePipe,
    NgClass,
    PageHeaderComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
  ],
  templateUrl: './issue-return.component.html',
})
export class IssueReturnComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly bookService = inject(BookService);
  private readonly memberService = inject(MemberService);
  private readonly transactionService = inject(TransactionService);
  private readonly alert = inject(AlertService);
  private readonly confirm = inject(ConfirmService);

  readonly books = signal<Book[]>([]);
  readonly members = signal<Member[]>([]);
  readonly openLoans = signal<Transaction[]>([]);
  readonly issuing = signal(false);
  readonly memberSearch = signal('');
  readonly bookSearch = signal('');

  readonly issueForm = this.fb.nonNullable.group({
    memberId: [0, [Validators.required, Validators.min(1)]],
    bookId: [0, [Validators.required, Validators.min(1)]],
    dueDate: [this.defaultDueDate(), Validators.required],
  });

  private readonly formValues = toSignal(
    this.issueForm.valueChanges.pipe(startWith(this.issueForm.getRawValue())),
    { initialValue: this.issueForm.getRawValue() }
  );

  readonly filteredMembers = computed(() => {
    const q = this.memberSearch().toLowerCase();
    return this.members().filter(
      (m) => !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)
    );
  });

  readonly filteredBooks = computed(() => {
    const q = this.bookSearch().toLowerCase();
    return this.books().filter(
      (b) =>
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q)
    );
  });

  readonly selectedBook = computed(() => {
    const id = Number(this.formValues()?.bookId ?? 0);
    if (!id) return null;
    return this.books().find((b) => b.id === id) ?? null;
  });

  readonly selectedMember = computed(() => {
    const id = Number(this.formValues()?.memberId ?? 0);
    if (!id) return null;
    return this.members().find((m) => m.id === id) ?? null;
  });

  readonly canIssue = computed(() => {
    const book = this.selectedBook();
    const member = this.selectedMember();
    return !this.issuing() && !!member && !!book && book.availableCopies > 0;
  });

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.bookService.getAll().subscribe((b) => this.books.set(b));
    this.memberService.getActive().subscribe((m) => this.members.set(m));
    this.loadOpen();
  }

  loadOpen(): void {
    this.transactionService.getOpen().subscribe((t) => this.openLoans.set(t));
  }

  async submitIssue(): Promise<void> {
    if (this.issueForm.invalid) {
      this.issueForm.markAllAsTouched();
      return;
    }
    const member = this.selectedMember();
    const book = this.selectedBook();
    if (!member || !book) return;

    const ok = await this.confirm.open({
      title: 'Confirm issue',
      message: `Issue "${book.title}" to ${member.name}? Due date: ${this.issueForm.controls.dueDate.value}.`,
      confirmText: 'Issue book',
    });
    if (!ok) return;

    const { memberId, bookId } = this.issueForm.getRawValue();
    this.issuing.set(true);
    this.transactionService
      .issue({ memberId: Number(memberId), bookId: Number(bookId) })
      .pipe(finalize(() => this.issuing.set(false)))
      .subscribe({
        next: () => {
          this.alert.showSuccess('Book issued successfully');
          this.issueForm.reset({ memberId: 0, bookId: 0, dueDate: this.defaultDueDate() });
          this.refresh();
        },
      });
  }

  async returnBook(tx: Transaction): Promise<void> {
    const ok = await this.confirm.open({
      title: 'Confirm return',
      message: `Mark "${tx.bookTitle}" as returned from ${tx.memberName}?`,
      confirmText: 'Return',
      variant: 'primary',
    });
    if (!ok) return;
    this.transactionService.returnBook(tx.id).subscribe({
      next: () => {
        this.alert.showSuccess('Book returned');
        this.refresh();
      },
    });
  }

  private defaultDueDate(): string {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  }
}
