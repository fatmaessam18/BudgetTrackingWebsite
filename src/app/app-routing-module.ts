
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Dashboard } from './features/dashboard/dashboard';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Expenses } from './features/expenses/expenses';
import { Income } from './features/income/income';
import { Budgets } from './features/budgets/budgets';
import { Goals } from './features/goals/goals';
import { Reports } from './features/reports/reports';

const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'dashboard', component: Dashboard },
  { path: 'expenses', component: Expenses },
  { path: 'income', component: Income },
  { path: 'budgets', component: Budgets },
  { path: 'goals', component: Goals },
  { path: 'reports', component: Reports },

  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

  { path: '**', redirectTo: 'dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
