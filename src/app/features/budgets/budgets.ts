
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  Budget,
  Transaction,
  EXPENSE_CATEGORIES
} from '../../models/finance.models';
import { BudgetService } from '../../services/budget.service';
import { TransactionService } from '../../services/transaction.service';

@Component({
  selector: 'app-budgets',
  standalone: false,
  templateUrl: './budgets.html',
  styleUrl: './budgets.css'
})
export class Budgets implements OnInit {
  private cdr = inject(ChangeDetectorRef);


  budgetForm: FormGroup;
  budgets: Budget[] = [];
  transactions: Transaction[] = [];
  categories = EXPENSE_CATEGORIES;

  loading = false;
  errorMessage = '';
  editingId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private budgetService: BudgetService,
    private transactionService: TransactionService
  ) {
    this.budgetForm = this.fb.group({
      month: ['', Validators.required],
      category: ['', Validators.required],
      limitAmount: [null, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.loadBudgets();
    this.loadTransactions();
  }

  loadBudgets(): void {
    this.loading = true;

    this.budgetService.getBudgets().subscribe({
      next: data => {
        this.budgets = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        console.error('Load Budgets Error:', error);
        this.errorMessage = 'Failed to load budgets.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadTransactions(): void {
    this.transactionService.getTransactions().subscribe({
      next: data => {
        this.transactions = data.filter(t => t.type === 'expense');
      },
      error: error => {
        console.error('Load Transactions Error:', error);
        this.errorMessage = 'Failed to load expenses.';
      }
    });
  }

  getSpent(budget: Budget): number {
    return this.transactions
      .filter(transaction =>
        transaction.category === budget.category &&
        transaction.date.startsWith(budget.month)
      )
      .reduce((total, transaction) => total + transaction.amount, 0);
  }

  getPercentage(budget: Budget): number {
    if (budget.limitAmount <= 0) return 0;

    return Math.min(
      (this.getSpent(budget) / budget.limitAmount) * 100,
      100
    );
  }

  isOverBudget(budget: Budget): boolean {
    return this.getSpent(budget) > budget.limitAmount;
  }

  saveBudget(): void {
    this.errorMessage = '';

    if (this.budgetForm.invalid) {
      this.budgetForm.markAllAsTouched();
      return;
    }

    const budget: Budget = {
      ...this.budgetForm.value,
      limitAmount: Number(this.budgetForm.value.limitAmount),
      userId: 'demo-user'
    };

    if (this.editingId) {
      this.budgetService.updateBudget(this.editingId, budget).subscribe({
        next: () => {
          this.resetForm();
          this.loadBudgets();
        },
        error: error => {
          console.error('Update Budget Error:', error);
          this.errorMessage =
            error.error?.error || error.message || 'Failed to update budget.';
        }
      });
    } else {
      this.budgetService.addBudget(budget).subscribe({
        next: () => {
          this.resetForm();
          this.loadBudgets();
        },
        error: error => {
          console.error('Add Budget Error:', error);
          this.errorMessage =
            error.error?.error || error.message || 'Failed to add budget.';
        }
      });
    }
  }

  editBudget(budget: Budget): void {
    if (!budget.id) return;

    this.editingId = budget.id;

    this.budgetForm.patchValue({
      month: budget.month,
      category: budget.category,
      limitAmount: budget.limitAmount
    });
  }

  deleteBudget(id?: string): void {
    if (!id) return;

    if (confirm('Are you sure you want to delete this budget?')) {
      this.budgetService.deleteBudget(id).subscribe({
        next: () => this.loadBudgets(),
        error: error => {
          console.error('Delete Budget Error:', error);
          this.errorMessage =
            error.error?.error || error.message || 'Failed to delete budget.';
        }
      });
    }
  }

  resetForm(): void {
    this.editingId = null;
    this.budgetForm.reset();
    this.errorMessage = '';
  }
}

