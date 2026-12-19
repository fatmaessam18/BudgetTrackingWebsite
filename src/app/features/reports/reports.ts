
import { Component, OnInit, computed, inject, signal, ChangeDetectorRef } from '@angular/core';
import { forkJoin } from 'rxjs';

import {
  Budget,
  SavingsGoal,
  Transaction
} from '../../models/finance.models';

import { AuthService } from '../../services/auth.service';
import { BudgetService } from '../../services/budget.service';
import { GoalService } from '../../services/goal.service';
import { TransactionService } from '../../services/transaction.service';

@Component({
  selector: 'app-reports',
  standalone: false,
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class Reports implements OnInit {

  private cdr = inject(ChangeDetectorRef);

  private auth = inject(AuthService);
  private transactionService = inject(TransactionService);
  private budgetService = inject(BudgetService);
  private goalService = inject(GoalService);

  loading = signal(true);
  error = signal(false);

  transactions = signal<Transaction[]>([]);
  budgets = signal<Budget[]>([]);
  goals = signal<SavingsGoal[]>([]);

  selectedMonth = signal(new Date().toISOString().slice(0, 7));

  // Total Income
  totalIncome = computed(() => this.total('income'));

  // Total Expenses
  totalExpenses = computed(() => this.total('expense'));

  // Total Savings in All Goals
  totalGoalSavings = computed(() =>
    this.goals().reduce(
      (sum, goal) => sum + Number(goal.currentAmount || 0),
      0
    )
  );

  // Available Balance
  balance = computed(() =>
    this.totalIncome()
    - this.totalExpenses()
    - this.totalGoalSavings()
  );

  // Monthly Income vs Expenses
  monthly = computed(() => {

    const months: Record<string, {
      month: string;
      income: number;
      expenses: number;
    }> = {};

    for (const t of this.transactions()) {

      const month = t.date.slice(0, 7);

      months[month] ??= {
        month,
        income: 0,
        expenses: 0
      };

      if (t.type === 'income') {
        months[month].income += Number(t.amount || 0);
      } else {
        months[month].expenses += Number(t.amount || 0);
      }
    }

    return Object.values(months)
      .sort((a, b) => b.month.localeCompare(a.month));
  });

  // Budget Variance
  variance = computed(() => {

    const month = this.selectedMonth();

    return this.budgets()
      .filter(b => b.month === month)
      .map(b => {

        const spent = this.transactions()
          .filter(t =>
            t.type === 'expense' &&
            t.category === b.category &&
            t.date.startsWith(month)
          )
          .reduce(
            (sum, t) => sum + Number(t.amount || 0),
            0
          );

        return {
          category: b.category,
          budget: b.limitAmount,
          spent,
          remaining: b.limitAmount - spent
        };
      });
  });

  // Load Reports Data
  ngOnInit(): void {

    const userId = this.auth.getCurrentUser()?.id;

    forkJoin({

      tx: this.transactionService.getTransactions(),

      budgets: this.budgetService.getBudgets(),

      goals: this.goalService.getGoals()

    }).subscribe({

      next: ({ tx, budgets, goals }) => {

        this.transactions.set(
          tx.filter(t => t.userId === userId)
        );

        this.budgets.set(
          budgets.filter(b => b.userId === userId)
        );

        this.goals.set(
          goals.filter(g => g.userId === userId)
        );

        this.loading.set(false);

        this.cdr.detectChanges();
      },

      error: error => {

        console.error('Reports loading error:', error);

        this.error.set(true);

        this.loading.set(false);

        this.cdr.detectChanges();
      }

    });
  }

  // Calculate Goal Progress
  progress(goal: SavingsGoal): number {

    if (goal.targetAmount <= 0) return 0;

    return Math.min(
      goal.currentAmount / goal.targetAmount,
      1
    );
  }

  // Calculate Total Income or Expenses
  private total(type: 'income' | 'expense'): number {

    return this.transactions()
      .filter(t => t.type === type)
      .reduce(
        (sum, t) => sum + Number(t.amount || 0),
        0
      );
  }

}
