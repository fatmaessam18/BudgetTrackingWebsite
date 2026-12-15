
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';

import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  // Page state
  isLoading = signal(false);
  errorMessage = signal('');

  hidePassword = true;
  hideConfirmPassword = true;

  // Available currencies
  currencies = [
    { code: 'EGP', name: 'Egyptian Pound' },
    { code: 'USD', name: 'US Dollar' },
    { code: 'EUR', name: 'Euro' },
    { code: 'GBP', name: 'British Pound' },
    { code: 'SAR', name: 'Saudi Riyal' },
    { code: 'AED', name: 'UAE Dirham' }
  ];

  // Reactive registration form
  registerForm = this.fb.nonNullable.group(
    {
      fullName: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.pattern(/\S/)
        ]
      ],

      email: [
        '',
        [
          Validators.required,
          Validators.email
        ]
      ],

      password: [
        '',
        [
          Validators.required,
          Validators.minLength(6)
        ]
      ],

      confirmPassword: [
        '',
        Validators.required
      ],

      currency: [
        'EGP',
        Validators.required
      ]
    },
    {
      validators: this.passwordMatchValidator
    }
  );

  // Check whether the passwords match
  passwordMatchValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const password = control.get('password')?.value;

    const confirmPassword =
      control.get('confirmPassword')?.value;

    return password === confirmPassword
      ? null
      : { passwordMismatch: true };
  }

  // Submit registration form
  onSubmit(): void {

    this.errorMessage.set('');

    if (this.isLoading()) {
      return;
    }

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);

    const {
      fullName,
      email,
      password,
      currency
    } = this.registerForm.getRawValue();

    const newUser = {
      fullName: fullName.trim(),
      email: email.trim(),
      currency
    };

    this.authService.register(
      newUser,
      password
    ).pipe(
      finalize(() => this.isLoading.set(false))
    ).subscribe({

      next: () => {

        this.snackBar.open(
          'Account created successfully!',
          'Close',
          { duration: 3000 }
        );

        this.router.navigate(['/dashboard']);
      },

      error: (error) => {

        switch (error.code) {

          case 'auth/email-already-in-use':
            this.errorMessage.set(
              'This email is already registered.'
            );
            break;

          case 'auth/invalid-email':
            this.errorMessage.set(
              'Please enter a valid email address.'
            );
            break;

          case 'auth/weak-password':
            this.errorMessage.set(
              'Please choose a stronger password.'
            );
            break;

          case 'auth/network-request-failed':
            this.errorMessage.set(
              'Network error. Please try again.'
            );
            break;

          default:
            this.errorMessage.set(
              'Registration failed. Please try again.'
            );

            console.error('Registration failed', error);
        }
      }
    });
  }
}
