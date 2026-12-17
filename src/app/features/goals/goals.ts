import { Component, OnInit, inject, signal, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SavingsGoal } from '../../models/finance.models';
import { AuthService } from '../../services/auth.service';
import { GoalService } from '../../services/goal.service';

@Component({
  selector: 'app-goals',
  standalone: false,
  templateUrl: './goals.html',
  styleUrl: './goals.css'
})
export class Goals implements OnInit {
  private cdr = inject(ChangeDetectorRef);

  private fb = inject(FormBuilder);
  private goalService = inject(GoalService);
  private auth = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  goals = signal<SavingsGoal[]>([]);
  loading = signal(true);
  deposits: Record<string, number> = {};

  form = this.fb.group({
    title: ['', Validators.required],
    targetAmount: [null as number | null, [Validators.required, Validators.min(1)]],
    deadline: ['', Validators.required]
  });

  ngOnInit(): void {
    this.loadGoals();
  }

  loadGoals(): void {
    const userId = this.auth.getCurrentUser()?.id;
    this.goalService.getGoals().subscribe({
      next: all => {
        this.goals.set(all.filter(g => g.userId === userId));
        this.loading.set(false);
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading.set(false);
        this.cdr.detectChanges();
        this.notify('Failed to load goals');
      }
    });
  }

  addGoal(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const user = this.auth.getCurrentUser();
    if (!user?.id) return;

    const value = this.form.getRawValue();
    const goal: SavingsGoal = {
      userId: user.id,
      title: value.title!,
      targetAmount: value.targetAmount!,
      currentAmount: 0,
      deadline: value.deadline!
    };

    this.goalService.addGoal(goal).subscribe({
      next: () => {
        this.form.reset();
        this.loadGoals();
        this.notify('Goal added');
      },
      error: () => this.notify('Could not add goal')
    });
  }

  addDeposit(goal: SavingsGoal): void {
    const amount = this.deposits[goal.id!];
    if (!amount || amount <= 0) {
      this.notify('Enter a valid amount');
      return;
    }

    const { id, ...data } = goal;
    this.goalService
      .updateGoal(id!, { ...data, currentAmount: goal.currentAmount + amount })
      .subscribe({
        next: () => {
          this.deposits[id!] = 0;
          this.loadGoals();
          this.notify('Deposit added');
        },
        error: () => this.notify('Could not add deposit')
      });
  }

  deleteGoal(goal: SavingsGoal): void {
    this.goalService.deleteGoal(goal.id!).subscribe({
      next: () => {
        this.loadGoals();
        this.notify('Goal deleted');
      },
      error: () => this.notify('Could not delete goal')
    });
  }

  progress(goal: SavingsGoal): number {
    return Math.min(goal.currentAmount / goal.targetAmount, 1);
  }

  private notify(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 3000 });
  }
}
