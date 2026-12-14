import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';

// Application Components
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Dashboard } from './features/dashboard/dashboard';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Expenses } from './features/expenses/expenses';
import { Income } from './features/income/income';
import { Budgets } from './features/budgets/budgets';
import { Goals } from './features/goals/goals';
import { Reports } from './features/reports/reports';
import { Navbar } from './shared/navbar/navbar';

import { firebaseAuthInterceptor }
  from './interceptors/firebase-auth.interceptor';

@NgModule({
  declarations: [
    App,
    Dashboard,
    Login,
    Register,
    Expenses,
    Income,
    Budgets,
    Goals,
    Reports,
    Navbar,
  ],

  imports: [
    BrowserModule,
    AppRoutingModule,

    // Forms
    FormsModule,
    ReactiveFormsModule,

    // Angular Material
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
    MatSlideToggleModule,
    MatProgressBarModule,
    MatIconModule,
    MatCardModule,
    MatSnackBarModule,
    MatDialogModule,
  ],

  providers: [
  provideBrowserGlobalErrorListeners(),
  provideHttpClient(
    withInterceptors([firebaseAuthInterceptor])
  )
],

  bootstrap: [App],
})
export class AppModule {}
