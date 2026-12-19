
import { inject } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';

import {
  Component,
  ViewChild,
  ElementRef,
  OnInit,
  AfterViewInit,
  OnDestroy
} from '@angular/core';

import { timeout } from 'rxjs/operators';

import Chart from 'chart.js/auto';

import {
  Transaction,
  Budget,
  SavingsGoal
} from '../../models/finance.models';

import { TransactionService } from '../../services/transaction.service';
import { BudgetService } from '../../services/budget.service';
import { GoalService } from '../../services/goal.service';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, AfterViewInit, OnDestroy {

  private cdr = inject(ChangeDetectorRef);

  constructor(
    private transactionService: TransactionService,
    private budgetService: BudgetService,
    private goalService: GoalService
  ) {}

  // Dashboard totals
  totalIncome = 0;
  totalExpenses = 0;
  totalGoalSavings = 0;

  monthlyBudget = 0;
  totalSpent = 0;

  // Spending Categories
  spendingCategories: {
    name: string;
    amount: number;
    color: string;
  }[] = [];

  // Income Sources
  incomeSources: {
    name: string;
    amount: number;
    percentage: number;
  }[] = [];

  // Recent Transactions
  recentTransactions: {
    title: string;
    category: string;
    date: string;
    amount: number;
    type: 'Income' | 'Expense';
  }[] = [];

  private allTransactions: Transaction[] = [];
  private allBudgets: Budget[] = [];
  private allGoals: SavingsGoal[] = [];

  isLoading = true;
  errorMessage = '';

  private spendingChart?: Chart;

  @ViewChild('spendingChart')
  spendingChartRef!: ElementRef<HTMLCanvasElement>;

  private readonly chartColors = [
    '#315B46',
    '#783F50',
    '#B9A89A',
    '#A3B18A',
    '#D4A373',
    '#8C6E63',
    '#6B8E9B'
  ];

  // Active Balance
  // Income - Expenses - Goal Savings
  get activeBalance(): number {
    return this.totalIncome
      - this.totalExpenses
      - this.totalGoalSavings;
  }

  // Remaining Budget
  get remainingBudget(): number {
    return this.monthlyBudget - this.totalSpent;
  }

  // Budget Percentage
  get budgetPercentage(): number {
    if (this.monthlyBudget <= 0) return 0;

    return Math.min(
      (this.totalSpent / this.monthlyBudget) * 100,
      100
    );
  }

  // Total Spending by Category
  get totalCategorySpending(): number {
    return this.spendingCategories.reduce(
      (total, category) => total + category.amount,
      0
    );
  }

  // Component Initialization
  ngOnInit(): void {
    this.loadDashboardData();
  }

  // Initialize Chart
  ngAfterViewInit(): void {
    this.createSpendingChart();
  }

  // Destroy Chart
  ngOnDestroy(): void {
    this.spendingChart?.destroy();
  }

  // Get Current Month in YYYY-MM Format
  private getCurrentMonth(): string {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');

    return `${year}-${month}`;
  }

  // Load Transactions, Budgets and Goals
  loadDashboardData(): void {

    this.isLoading = true;
    this.errorMessage = '';

    // Load Transactions
    this.transactionService.getTransactions()
      .pipe(
        timeout(20000)
      )
      .subscribe({

        next: transactions => {

          this.allTransactions = transactions;

          console.log(
            'Transactions loaded:',
            transactions.length
          );

          this.calculateDashboardData();

          this.isLoading = false;
          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            'Transactions loading error:',
            error
          );

          this.errorMessage =
            'Could not load transactions. Please check your connection.';

          this.isLoading = false;
          this.cdr.detectChanges();
        }

      });

    // Load Budgets Independently
    this.budgetService.getBudgets()
      .pipe(
        timeout(20000)
      )
      .subscribe({

        next: budgets => {

          this.allBudgets = budgets;

          console.log(
            'Budgets loaded:',
            budgets.length
          );

          this.calculateDashboardData();
          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            'Budgets loading error:',
            error
          );

          this.errorMessage =
            'Could not load budgets. Please check your connection.';

          this.cdr.detectChanges();
        }

      });

    // Load Savings Goals
    this.goalService.getGoals()
      .pipe(
        timeout(20000)
      )
      .subscribe({

        next: goals => {

          this.allGoals = goals;

          // Calculate total saved amount in all goals
          this.totalGoalSavings = this.allGoals.reduce(
            (total, goal) =>
              total + Number(goal.currentAmount || 0),
            0
          );

          console.log(
            'Total Goal Savings:',
            this.totalGoalSavings
          );

          this.cdr.detectChanges();
        },

        error: error => {

          console.error(
            'Goals loading error:',
            error
          );

        }

      });
  }

  // Calculate All Dashboard Sections
  private calculateDashboardData(): void {

    const currentMonth = this.getCurrentMonth();

    // Separate Income and Expenses
    const incomes = this.allTransactions.filter(
      transaction => transaction.type === 'income'
    );

    const expenses = this.allTransactions.filter(
      transaction => transaction.type === 'expense'
    );

    // Calculate Total Income
    this.totalIncome = incomes.reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0
    );

    // Calculate Total Expenses
    this.totalExpenses = expenses.reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0
    );

    // Current Month Expenses
    const currentMonthExpenses = expenses.filter(
      transaction =>
        transaction.date?.startsWith(currentMonth)
    );

    // Current Month Budget
    this.monthlyBudget = this.allBudgets
      .filter(
        budget => budget.month === currentMonth
      )
      .reduce(
        (total, budget) =>
          total + Number(budget.limitAmount || 0),
        0
      );

    // Current Month Spending
    this.totalSpent = currentMonthExpenses.reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0
    );

    // Spending Categories
    this.spendingCategories = this.groupByCategory(
      currentMonthExpenses
    );

    // Current Month Income
    const currentMonthIncomes = incomes.filter(
      transaction =>
        transaction.date?.startsWith(currentMonth)
    );

    const groupedIncome = this.groupByCategory(
      currentMonthIncomes
    );

    const currentMonthIncomeTotal = groupedIncome.reduce(
      (total, source) => total + source.amount,
      0
    );

    // Income Sources and Percentages
    this.incomeSources = groupedIncome.map(source => ({
      name: source.name,
      amount: source.amount,

      percentage: currentMonthIncomeTotal > 0
        ? Math.round(
            (source.amount / currentMonthIncomeTotal) * 100
          )
        : 0
    }));

    // Latest 5 Transactions
    this.recentTransactions = [...this.allTransactions]
      .sort((a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
      )
      .slice(0, 5)
      .map(transaction => ({

        title: transaction.title,
        category: transaction.category,

        date: this.formatTransactionDate(
          transaction.date
        ),

        amount: Number(transaction.amount || 0),

        type: transaction.type === 'income'
          ? 'Income'
          : 'Expense'

      }));

    // Refresh Spending Chart
    this.updateSpendingChart();
  }

  // Group Transactions by Category
  private groupByCategory(
    transactions: Transaction[]
  ): {
    name: string;
    amount: number;
    color: string;
  }[] {

    const grouped = new Map<string, number>();

    transactions.forEach(transaction => {

      const category = transaction.category || 'Other';

      grouped.set(
        category,
        (grouped.get(category) || 0) +
        Number(transaction.amount || 0)
      );

    });

    return Array.from(grouped.entries())
      .map(([name, amount], index) => ({

        name,
        amount,

        color: this.chartColors[
          index % this.chartColors.length
        ]

      }))
      .sort((a, b) => b.amount - a.amount);
  }

  // Format Transaction Date
  private formatTransactionDate(date: string): string {

    if (!date) return '';

    const parsedDate = new Date(`${date}T12:00:00`);

    if (isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric'
    });
  }

  // Create Doughnut Chart
  private createSpendingChart(): void {

    if (!this.spendingChartRef) return;

    this.spendingChart = new Chart(
      this.spendingChartRef.nativeElement,
      {

        type: 'doughnut',

        data: {

          labels: this.spendingCategories.map(
            category => category.name
          ),

          datasets: [{

            data: this.spendingCategories.map(
              category => category.amount
            ),

            backgroundColor: this.spendingCategories.map(
              category => category.color
            ),

            borderWidth: 0,
            hoverOffset: 8

          }]

        },

        options: {

          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',

          plugins: {

            legend: {
              display: false
            }

          }

        }

      }
    );
  }

  // Update Chart After Data Arrives
  private updateSpendingChart(): void {

    if (!this.spendingChart) return;

    this.spendingChart.data.labels =
      this.spendingCategories.map(
        category => category.name
      );

    this.spendingChart.data.datasets[0].data =
      this.spendingCategories.map(
        category => category.amount
      );

    this.spendingChart.data.datasets[0].backgroundColor =
      this.spendingCategories.map(
        category => category.color
      );

    this.spendingChart.update();
  }

}
