
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { finalize } from 'rxjs/operators';

import {
  Transaction,
  INCOME_CATEGORIES
} from '../../models/finance.models';

import { TransactionService } from '../../services/transaction.service';

@Component({
  selector: 'app-income',
  standalone: false,
  templateUrl: './income.html',
  styleUrl: './income.css'
})
export class Income implements OnInit {
  private cdr = inject(ChangeDetectorRef);


  incomeForm: FormGroup;
  incomes: Transaction[] = [];
  categories = INCOME_CATEGORIES;

  displayedColumns: string[] = [
    'title',
    'category',
    'amount',
    'date',
    'actions'
  ];

  editingId: string | null = null;
  loading = false;
  isSaving = false;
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

  // Load income records
  loadIncomes(): void {
    this.loading = true;

    this.transactionService.getTransactions().subscribe({
      next: (data: Transaction[]) => {
        this.incomes = data.filter(
          item => item.type === 'income'
        );

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: error => {
        console.error('Income loading error:', error);
        this.errorMessage = 'Failed to load income.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Add or update income
  saveIncome(): void {

    // Prevent repeated submissions
    if (this.isSaving) {
      return;
    }

    if (this.incomeForm.invalid) {
      this.incomeForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    const income: Transaction = {
      ...this.incomeForm.value,
      userId: '',
      type: 'income',
      isRecurring: false,
      amount: Number(this.incomeForm.value.amount)
    };
if (this.editingId) {

  const id = this.editingId;

  this.transactionService.updateTransaction(id, income)
    .pipe(
      finalize(() => {
        this.isSaving = false;
      })
    )
    .subscribe({
      next: () => {
        this.resetForm();
        this.loadIncomes();
      },
      error: error => {
        console.error('Income update error:', error);
        this.errorMessage = 'Failed to update income.';
      }
    });

} else {

  this.transactionService.addTransaction(income)
    .pipe(
      finalize(() => {
        this.isSaving = false;
      })
    )
    .subscribe({
      next: () => {
        this.resetForm();
        this.loadIncomes();
      },
      error: error => {
        console.error('Income add error:', error);
        this.errorMessage = 'Failed to add income.';
      }
    });

}
}

  // Edit income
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

  // Delete income
  deleteIncome(id?: string): void {
    if (!id) return;

    if (!confirm('Are you sure you want to delete this income?')) {
      return;
    }

    this.transactionService.deleteTransaction(id).subscribe({
      next: () => {
        this.loadIncomes();
      },

      error: error => {
        console.error('Income deletion error:', error);
        this.errorMessage = 'Failed to delete income.';
      }
    });
  }

  // Reset form
  resetForm(): void {
    this.editingId = null;

    this.incomeForm.reset({
      title: '',
      amount: null,
      category: '',
      date: '',
      notes: ''
    });

    this.errorMessage = '';
  }
}

