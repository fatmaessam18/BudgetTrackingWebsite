
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Authentication Guard
import { authGuard } from './guards/auth.guard';

// Components
import { Dashboard } from './features/dashboard/dashboard';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Expenses } from './features/expenses/expenses';
import { Income } from './features/income/income';
import { Budgets } from './features/budgets/budgets';
import { Goals } from './features/goals/goals';
import { Reports } from './features/reports/reports';

const routes: Routes = [

  // Public routes
  {
    path: 'login',
    component: Login
  },

  {
    path: 'register',
    component: Register
  },

  // Protected routes
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard]
  },

  {
    path: 'expenses',
    component: Expenses,
    canActivate: [authGuard]
  },

  {
    path: 'income',
    component: Income,
    canActivate: [authGuard]
  },

  {
    path: 'budgets',
    component: Budgets,
    canActivate: [authGuard]
  },

  {
    path: 'goals',
    component: Goals,
    canActivate: [authGuard]
  },

  {
    path: 'reports',
    component: Reports,
    canActivate: [authGuard]
  },

  // Default route
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },

  // Unknown routes
  {
    path: '**',
    redirectTo: 'dashboard'
  }

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
