
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';

import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  // Page state
  isLoading = signal(false);
  errorMessage = signal('');

  hidePassword = true;

  // Reactive login form
  loginForm = this.fb.nonNullable.group({

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    password: [
      '',
      Validators.required
    ]

  });

  // Submit login form
  onSubmit(): void {

    this.errorMessage.set('');

    if (this.isLoading()) {
      return;
    }

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);

    const { email, password } =
      this.loginForm.getRawValue();

    this.authService.login(
      email.trim(),
      password
    ).pipe(

      finalize(() => this.isLoading.set(false))

    ).subscribe({

      next: (user) => {

        this.snackBar.open(
          `Welcome back, ${user.fullName}!`,
          'Close',
          { duration: 3000 }
        );

        this.router.navigate(['/dashboard']);

      },

      error: (error) => {

        switch (error.code) {

          case 'auth/invalid-credential':
          case 'auth/wrong-password':
          case 'auth/user-not-found':

            this.errorMessage.set(
              'Incorrect email or password.'
            );
            break;

          case 'auth/invalid-email':

            this.errorMessage.set(
              'Please enter a valid email address.'
            );
            break;

          case 'auth/user-disabled':

            this.errorMessage.set(
              'This account has been disabled.'
            );
            break;

          case 'auth/too-many-requests':

            this.errorMessage.set(
              'Too many login attempts. Please try again later.'
            );
            break;

          case 'auth/network-request-failed':

            this.errorMessage.set(
              'Network error. Please check your connection.'
            );
            break;

          default:

            this.errorMessage.set(
              'Login failed. Please try again.'
            );

            console.error('Login failed', error);
        }

      }

    });

  }

}
