import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { BookService } from '../../../../core/services/book.service';
import { AlertService } from '../../../../core/services/alert.service';
import { Book } from '../../../../core/models/book.model';

@Component({
  selector: 'app-book-form-panel',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './book-form-panel.component.html',
})
export class BookFormPanelComponent {
  private readonly fb = inject(FormBuilder);
  private readonly bookService = inject(BookService);
  private readonly alert = inject(AlertService);

  readonly book = input<Book | null>(null);
  readonly saved = output<void>();
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    author: ['', Validators.required],
    isbn: ['', Validators.required],
    category: [''],
    totalCopies: [1, [Validators.required, Validators.min(0)]],
    shelfLocation: [''],
  });

  constructor() {
    effect(() => {
      const b = this.book();
      if (b) {
        this.form.patchValue({
          title: b.title,
          author: b.author,
          isbn: b.isbn,
          category: b.category ?? '',
          totalCopies: b.totalCopies,
          shelfLocation: b.shelfLocation ?? '',
        });
        this.form.controls.isbn.disable();
      } else {
        this.form.reset({ title: '', author: '', isbn: '', category: '', totalCopies: 1, shelfLocation: '' });
        this.form.controls.isbn.enable();
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const b = this.book();
    this.saving.set(true);

    const req$ = b
      ? this.bookService.update(b.id, {
          title: raw.title,
          author: raw.author,
          category: raw.category || undefined,
          totalCopies: raw.totalCopies,
          shelfLocation: raw.shelfLocation || undefined,
        })
      : this.bookService.create({
          title: raw.title,
          author: raw.author,
          isbn: raw.isbn,
          category: raw.category || undefined,
          totalCopies: raw.totalCopies,
          shelfLocation: raw.shelfLocation || undefined,
        });

    req$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.alert.showSuccess(b ? 'Book updated' : 'Book created');
        this.saved.emit();
      },
    });
  }
}
