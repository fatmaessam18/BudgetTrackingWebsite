
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { Transaction } from '../models/finance.models';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  getTransactions(): Observable<Transaction[]> {
    return of([]);
  }

  addTransaction(tx: Transaction): Observable<any> {
    return throwError(() => new Error('Not implemented yet'));
  }

  updateTransaction(id: string, tx: Transaction): Observable<any> {
    return throwError(() => new Error('Not implemented yet'));
  }

  deleteTransaction(id: string): Observable<any> {
    return throwError(() => new Error('Not implemented yet'));
  }
}
