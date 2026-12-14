
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { SavingsGoal } from '../models/finance.models';

@Injectable({
  providedIn: 'root'
})
export class GoalService {

  getGoals(): Observable<SavingsGoal[]> {
    return of([]);
  }

  addGoal(goal: SavingsGoal): Observable<any> {
    return throwError(() => new Error('Not implemented yet'));
  }

  updateGoal(id: string, goal: SavingsGoal): Observable<any> {
    return throwError(() => new Error('Not implemented yet'));
  }

  deleteGoal(id: string): Observable<any> {
    return throwError(() => new Error('Not implemented yet'));
  }
}
