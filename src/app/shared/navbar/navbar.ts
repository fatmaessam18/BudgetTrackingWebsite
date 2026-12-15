
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {

  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  // Current authenticated user
  currentUser$ = this.authService.currentUser$;

  // Logout loading state
  isLoggingOut = signal(false);

  // Navigation links
  navLinks = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Expenses', path: '/expenses' },
    { label: 'Income', path: '/income' },
    { label: 'Budgets', path: '/budgets' },
    { label: 'Goals', path: '/goals' },
    { label: 'Reports', path: '/reports' }
  ];

  // Generate avatar initials
  getInitials(fullName: string): string {

    return fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(name => name.charAt(0))
      .join('')
      .toUpperCase();

  }

  // Get user's first name
  getFirstName(fullName: string): string {

    return fullName.trim().split(/\s+/)[0];

  }

  // Notification feedback
  showNotifications(): void {

    this.snackBar.open(
      'No new notifications',
      'Close',
      { duration: 3000 }
    );

  }

  // Logout
  logout(): void {

    if (this.isLoggingOut()) {
      return;
    }

    this.isLoggingOut.set(true);

    this.authService.logout().pipe(

      finalize(() => this.isLoggingOut.set(false))

    ).subscribe({

      next: () => {

        this.router.navigate(
          ['/login'],
          { replaceUrl: true }
        );

        this.snackBar.open(
          'Logged out successfully',
          'Close',
          { duration: 3000 }
        );

      },

      error: () => {

        this.snackBar.open(
          'Logout failed. Please try again.',
          'Close',
          { duration: 3000 }
        );

      }

    });

  }

}
