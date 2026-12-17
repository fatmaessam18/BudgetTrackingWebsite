
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';

import { Transaction, EXPENSE_CATEGORIES } from '../../models/finance.models';
import { TransactionService } from '../../services/transaction.service';

@Component({
  selector: 'app-expenses',
  standalone: false,
  templateUrl: './expenses.html',
  styleUrl: './expenses.css',
})
export class Expenses implements OnInit {
  private cdr = inject(ChangeDetectorRef);


  expenses: Transaction[] = [];
  filteredExpenses: Transaction[] = [];

  categories = EXPENSE_CATEGORIES;
  selectedCategory = 'All';

  expenseForm: FormGroup;
  isEditing = false;
  editingId: string | null = null;
  isLoading = false;

  displayedColumns: string[] = [
    'title',
    'category',
    'amount',
    'date',
    'recurring',
    'actions'
  ];

  constructor(
    private fb: FormBuilder,
    private transactionService: TransactionService,
    private snackBar: MatSnackBar
  ) {
    this.expenseForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(2)]],
      amount: [null, [Validators.required, Validators.min(0.01)]],
      category: ['', Validators.required],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      isRecurring: [false],
      notes: ['']
    });
  }

  ngOnInit(): void {
    this.loadExpenses();
  }

  loadExpenses(): void {
    this.isLoading = true;

    this.transactionService.getTransactions().subscribe({
      next: (transactions) => {
        this.expenses = transactions.filter(
          transaction => transaction.type === 'expense'
        );

        this.applyFilter();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.showMessage('Could not load expenses.');
      }
    });
  }

  applyFilter(): void {
    if (this.selectedCategory === 'All') {
      this.filteredExpenses = [...this.expenses];
    } else {
      this.filteredExpenses = this.expenses.filter(
        expense => expense.category === this.selectedCategory
      );
    }
  }

  onCategoryChange(category: string): void {
    this.selectedCategory = category;
    this.applyFilter();
  }

  saveExpense(): void {
    if (this.expenseForm.invalid) {
      this.expenseForm.markAllAsTouched();
      return;
    }

    const expense: Transaction = {
      ...this.expenseForm.value,
      type: 'expense',
      userId: '',
      amount: Number(this.expenseForm.value.amount)
    };

    if (this.isEditing && this.editingId) {
      this.transactionService.updateTransaction(
        this.editingId,
        expense
      ).subscribe({
        next: () => {
          this.showMessage('Expense updated successfully.');
          this.resetForm();
          this.loadExpenses();
        },
        error: () => this.showMessage('Could not update expense.')
      });
    } else {
      this.transactionService.addTransaction(expense).subscribe({
        next: () => {
          this.showMessage('Expense added successfully.');
          this.resetForm();
          this.loadExpenses();
        },
        error: () => this.showMessage('Could not add expense.')
      });
    }
  }

  editExpense(expense: Transaction): void {
    this.isEditing = true;
    this.editingId = expense.id ?? null;

    this.expenseForm.patchValue({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      isRecurring: expense.isRecurring,
      notes: expense.notes ?? ''
    });
  }

  deleteExpense(id?: string): void {
    if (!id) return;

    if (!confirm('Are you sure you want to delete this expense?')) {
      return;
    }

    this.transactionService.deleteTransaction(id).subscribe({
      next: () => {
        this.showMessage('Expense deleted successfully.');
        this.loadExpenses();
      },
      error: () => this.showMessage('Could not delete expense.')
    });
  }

  resetForm(): void {
    this.expenseForm.reset({
      title: '',
      amount: null,
      category: '',
      date: new Date().toISOString().split('T')[0],
      isRecurring: false,
      notes: ''
    });

    this.isEditing = false;
    this.editingId = null;
  }
   getTotalExpenses(): number {
   return this.expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
      );
   }
  private showMessage(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000
    });
  }
}

