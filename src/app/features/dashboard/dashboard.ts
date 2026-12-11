
import {
  Component,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnDestroy
} from '@angular/core';

import Chart from 'chart.js/auto';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements AfterViewInit, OnDestroy {

  // ACTIVE BALANCE
  totalIncome: number = 20000;
  totalExpenses: number = 7500;

  get activeBalance(): number {
    return this.totalIncome - this.totalExpenses;
  }

  // MONTHLY BUDGET
  monthlyBudget: number = 10000;
  totalSpent: number = 3500;

  get remainingBudget(): number {
    return this.monthlyBudget - this.totalSpent;
  }

  get budgetPercentage(): number {
    return (this.totalSpent / this.monthlyBudget) * 100;
  }

  // SPENDING CATEGORIES
  spendingCategories = [
    { name: 'Food', amount: 2000, color: '#315B46' },
    { name: 'Shopping', amount: 1000, color: '#783F50' },
    { name: 'Transport', amount: 500, color: '#B9A89A' }
  ];

  get totalCategorySpending(): number {
    return this.spendingCategories.reduce(
      (total, category) => total + category.amount,
      0
    );
  }

  // DONUT CHART
  @ViewChild('spendingChart')
  spendingChartRef!: ElementRef<HTMLCanvasElement>;

  private spendingChart?: Chart;

  ngAfterViewInit(): void {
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

  ngOnDestroy(): void {
    this.spendingChart?.destroy();
  }

  // INCOME SOURCES
  incomeSources = [
    { name: 'Salary', amount: 15000, percentage: 75 },
    { name: 'Freelance', amount: 3000, percentage: 15 },
    { name: 'Other', amount: 2000, percentage: 10 }
  ];

  // RECENT TRANSACTIONS
  recentTransactions = [
    {
      title: 'Monthly Salary',
      category: 'Salary',
      date: 'Dec 10, 2026',
      amount: 15000,
      type: 'Income'
    },
    {
      title: 'Grocery Shopping',
      category: 'Food',
      date: 'Dec 09, 2026',
      amount: 1200,
      type: 'Expense'
    },
    {
      title: 'Freelance Project',
      category: 'Freelance',
      date: 'Dec 08, 2026',
      amount: 3000,
      type: 'Income'
    },
    {
      title: 'Transportation',
      category: 'Transport',
      date: 'Dec 07, 2026',
      amount: 500,
      type: 'Expense'
    },
    {
      title: 'Online Shopping',
      category: 'Shopping',
      date: 'Dec 06, 2026',
      amount: 1000,
      type: 'Expense'
    }
  ];

}
