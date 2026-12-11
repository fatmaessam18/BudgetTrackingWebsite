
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

  // Temporary data until we connect TransactionService
  totalIncome: number = 20000;
  totalExpenses: number = 7500;

  // Calculate active balance
  get activeBalance(): number {
    return this.totalIncome - this.totalExpenses;
  }

  // Temporary data until we connect BudgetService
  monthlyBudget: number = 10000;
  totalSpent: number = 3500;

  get remainingBudget(): number {
    return this.monthlyBudget - this.totalSpent;
  }

  get budgetPercentage(): number {
    return (this.totalSpent / this.monthlyBudget) * 100;
  }

  // Temporary spending categories
  spendingCategories = [
    { name: 'Food', amount: 2000, color: '#315B46' },
    { name: 'Shopping', amount: 1000, color: '#783F50' },
    { name: 'Transport', amount: 500, color: '#DCE8D5' }
  ];

  get totalCategorySpending(): number {
    return this.spendingCategories.reduce(
      (total, category) => total + category.amount,
      0
    );
  }

  // Donut Chart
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

            backgroundColor: [
              '#315B46',
              '#783F50',
              '#DCE8D5'
            ],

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
}
