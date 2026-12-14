
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { User } from '../models/finance.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  register(user: User, password: string): Observable<any> {
    return throwError(() => new Error('Registration not implemented yet'));
  }

  login(email: string, password: string): Observable<User | null> {
    return of(null);
  }

  logout(): void {
  }

  getCurrentUser(): User | null {
    return null;
  }

  isLoggedIn(): boolean {
    return false;
  }
}
