
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Observable, from, of, throwError } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

import { Transaction } from '../models/finance.models';
import { BASE_URL, firebaseAuth } from '../config/firebase.config';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  private readonly url = `${BASE_URL}/transactions`;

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

  // GET all transactions belonging to the current user
  getTransactions(): Observable<Transaction[]> {
    return this.getUserId().pipe(
      switchMap(uid =>
        this.http.get<Record<string, Transaction> | null>(
          `${this.url}/${uid}.json`
        )
      ),
      map(data =>
        data
          ? Object.entries(data).map(([id, transaction]) => ({
              ...transaction,
              id
            }))
          : []
      )
    );
  }

  // ADD a new transaction
  addTransaction(tx: Transaction): Observable<{ name: string }> {
    return this.getUserId().pipe(
      switchMap(uid => {
        const { id, ...data } = tx;

        const transactionData = {
          ...data,
          userId: uid
        };

        return this.http.post<{ name: string }>(
          `${this.url}/${uid}.json`,
          transactionData
        );
      })
    );
  }

  // UPDATE an existing transaction
  updateTransaction(id: string, tx: Transaction): Observable<Transaction> {
    return this.getUserId().pipe(
      switchMap(uid => {
        const { id: ignoredId, ...data } = tx;

        const transactionData = {
          ...data,
          userId: uid
        };

        return this.http.put<Transaction>(
          `${this.url}/${uid}/${id}.json`,
          transactionData
        );
      })
    );
  }

  // DELETE a transaction
  deleteTransaction(id: string): Observable<null> {
    return this.getUserId().pipe(
      switchMap(uid =>
        this.http.delete<null>(
          `${this.url}/${uid}/${id}.json`
        )
      )
    );
  }
}
