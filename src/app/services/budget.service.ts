
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import {
  Observable,
  from,
  of,
  throwError
} from 'rxjs';

import {
  map,
  switchMap
} from 'rxjs/operators';

import { Budget } from '../models/finance.models';

import {
  BASE_URL,
  firebaseAuth
} from '../config/firebase.config';

@Injectable({
  providedIn: 'root'
})
export class BudgetService {

  private readonly url = `${BASE_URL}/budgets`;

  constructor(private http: HttpClient) {}

  // Get the currently authenticated user's UID
  private getUserId(): Observable<string> {

    return from(firebaseAuth.authStateReady()).pipe(

      switchMap(() => {

        const user = firebaseAuth.currentUser;

        if (!user) {
          return throwError(
            () => new Error('User is not authenticated')
          );
        }

        return of(user.uid);

      })

    );

  }

  // GET all budgets belonging to the current user
  getBudgets(): Observable<Budget[]> {

    return this.getUserId().pipe(

      switchMap(uid =>
        this.http.get<Record<string, Budget> | null>(
          `${this.url}/${uid}.json`
        )
      ),

      map(response =>
        response
          ? Object.entries(response).map(([id, budget]) => ({
              ...budget,
              id
            }))
          : []
      )

    );

  }

  // ADD a new budget
  addBudget(budget: Budget): Observable<any> {

    return this.getUserId().pipe(

      switchMap(uid => {

        const { id, ...data } = budget;

        const budgetData = {
          ...data,
          userId: uid
        };

        return this.http.post(
          `${this.url}/${uid}.json`,
          budgetData
        );

      })

    );

  }

  // UPDATE an existing budget
  updateBudget(
    id: string,
    budget: Budget
  ): Observable<any> {

    return this.getUserId().pipe(

      switchMap(uid => {

        const { id: ignoredId, ...data } = budget;

        const budgetData = {
          ...data,
          userId: uid
        };

        return this.http.put(
          `${this.url}/${uid}/${id}.json`,
          budgetData
        );

      })

    );

  }

  // DELETE a budget
  deleteBudget(id: string): Observable<any> {

    return this.getUserId().pipe(

      switchMap(uid =>
        this.http.delete(
          `${this.url}/${uid}/${id}.json`
        )
      )

    );

  }

}
