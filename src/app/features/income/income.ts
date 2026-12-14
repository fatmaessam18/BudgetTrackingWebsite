import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Transaction } from '../../models/finance.models';
import { INCOME_CATEGORIES } from '../../models/finance.models';
import { TransactionService } from '../../services/transaction.service';

@Component({
  selector: 'app-income',
  standalone: false,
  templateUrl: './income.html',
  styleUrl: './income.css'
})
export class Income implements OnInit {
  incomeForm: FormGroup;
  incomes: Transaction[] = [];
  categories = INCOME_CATEGORIES;

  displayedColumns: string[] = [
    'title', 'category', 'amount', 'date', 'actions'
  ];

  editingId: string | null = null;
  loading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private transactionService: TransactionService
  ) {
    this.incomeForm = this.fb.group({
      title: ['', Validators.required],
      amount: [null, [Validators.required, Validators.min(1)]],
      category: ['', Validators.required],
      date: ['', Validators.required],
      notes: ['']
    });
  }

  ngOnInit(): void {
    this.loadIncomes();
  }

  loadIncomes(): void {
    this.loading = true;

    this.transactionService.getTransactions().subscribe({
      next: (data: Transaction[]) => {
        this.incomes = data.filter(item => item.type === 'income');
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load income.';
        this.loading = false;
      }
    });
  }

  saveIncome(): void {
    if (this.incomeForm.invalid) {
      this.incomeForm.markAllAsTouched();
      return;
    }

    const income: Transaction = {
      ...this.incomeForm.value,
      userId: 'demo-user',
      type: 'income',
      isRecurring: false
    };

    if (this.editingId) {
      this.transactionService
        .updateTransaction(this.editingId, income)
        .subscribe({
          next: () => {
            this.resetForm();
            this.loadIncomes();
          },
          error: () => this.errorMessage = 'Failed to update income.'
        });
    } else {
      this.transactionService.addTransaction(income).subscribe({
        next: () => {
          this.resetForm();
          this.loadIncomes();
        },
        error: () => this.errorMessage = 'Failed to add income.'
      });
    }
  }

  editIncome(income: Transaction): void {
    if (!income.id) return;

    this.editingId = income.id;

    this.incomeForm.patchValue({
      title: income.title,
      amount: income.amount,
      category: income.category,
      date: income.date,
      notes: income.notes || ''
    });
  }

  deleteIncome(id?: string): void {
    if (!id) return;

    if (confirm('Are you sure you want to delete this income?')) {
      this.transactionService.deleteTransaction(id).subscribe({
        next: () => this.loadIncomes(),
        error: () => this.errorMessage = 'Failed to delete income.'
      });
    }
  }

  resetForm(): void {
    this.editingId = null;
    this.incomeForm.reset();
    this.errorMessage = '';
  }
}