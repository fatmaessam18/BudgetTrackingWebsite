import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { SavingsGoal } from '../models/finance.models';
import { BASE_URL } from '../config/firebase.config';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class GoalService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private get url(): string {
    const uid = this.auth.getCurrentUser()?.id;
    return `${BASE_URL}/goals/${uid}`;
  }

  getGoals(): Observable<SavingsGoal[]> {
    return this.http
      .get<{ [key: string]: SavingsGoal } | null>(`${this.url}.json`)
      .pipe(
        map(res => (res ? Object.keys(res).map(id => ({ ...res[id], id })) : []))
      );
  }

  addGoal(goal: SavingsGoal): Observable<any> {
    return this.http.post(`${this.url}.json`, goal);
  }

  updateGoal(id: string, goal: SavingsGoal): Observable<any> {
    return this.http.put(`${this.url}/${id}.json`, goal);
  }

  deleteGoal(id: string): Observable<any> {
    return this.http.delete(`${this.url}/${id}.json`);
  }
}