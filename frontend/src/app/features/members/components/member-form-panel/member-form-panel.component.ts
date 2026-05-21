import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { MemberService } from '../../../../core/services/member.service';
import { AlertService } from '../../../../core/services/alert.service';
import { Member, MemberStatus } from '../../../../core/models/member.model';

@Component({
  selector: 'app-member-form-panel',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './member-form-panel.component.html',
})
export class MemberFormPanelComponent {
  private readonly fb = inject(FormBuilder);
  private readonly memberService = inject(MemberService);
  private readonly alert = inject(AlertService);

  readonly member = input<Member | null>(null);
  readonly saved = output<void>();
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    status: ['ACTIVE' as MemberStatus, Validators.required],
  });

  constructor() {
    effect(() => {
      const m = this.member();
      if (m) {
        this.form.patchValue({ name: m.name, email: m.email, status: m.status });
        this.form.controls.status.enable();
      } else {
        this.form.reset({ name: '', email: '', status: 'ACTIVE' });
        this.form.controls.status.disable();
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const m = this.member();
    this.saving.set(true);

    const req$ = m
      ? this.memberService.update(m.id, raw)
      : this.memberService.create({ name: raw.name, email: raw.email });

    req$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.alert.showSuccess(m ? 'Member updated' : 'Member created');
        this.saved.emit();
      },
    });
  }
}
