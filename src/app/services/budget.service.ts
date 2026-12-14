import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Budget } from '../models/finance.models';

const BASE_URL =
  'https://budgettrackingwebsite-default-rtdb.europe-west1.firebasedatabase.app';

@Injectable({
  providedIn: 'root'
})
export class BudgetService {

  private readonly url = `${BASE_URL}/budgets`;

  constructor(private http: HttpClient) {}

  getBudgets(): Observable<Budget[]> {
    return this.http
      .get<Record<string, Budget> | null>(`${this.url}.json`)
      .pipe(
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

  addBudget(budget: Budget): Observable<any> {
    const { id, ...data } = budget;
    return this.http.post(`${this.url}.json`, data);
  }

  updateBudget(id: string, budget: Budget): Observable<any> {
    const { id: ignoredId, ...data } = budget;
    return this.http.put(`${this.url}/${id}.json`, data);
  }

  deleteBudget(id: string): Observable<any> {
    return this.http.delete(`${this.url}/${id}.json`);
  }
}