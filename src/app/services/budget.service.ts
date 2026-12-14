
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { Budget } from '../models/finance.models';

@Injectable({
  providedIn: 'root'
})
export class BudgetService {

  getBudgets(): Observable<Budget[]> {
    return of([]);
  }

  addBudget(budget: Budget): Observable<any> {
    return throwError(() => new Error('Not implemented yet'));
  }

  updateBudget(id: string, budget: Budget): Observable<any> {
    return throwError(() => new Error('Not implemented yet'));
  }

  deleteBudget(id: string): Observable<any> {
    return throwError(() => new Error('Not implemented yet'));
  }
}
