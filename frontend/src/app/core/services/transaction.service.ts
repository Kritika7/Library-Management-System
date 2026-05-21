import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { IssueBookRequest, Transaction } from '../models/transaction.model';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly api = inject(ApiService);

  issue(body: IssueBookRequest): Observable<Transaction> {
    return this.api.post<Transaction>('/transactions/issue', body);
  }

  returnBook(id: number): Observable<Transaction> {
    return this.api.post<Transaction>(`/transactions/${id}/return`, {});
  }

  getHistory(memberId?: number, bookId?: number): Observable<Transaction[]> {
    const params: Record<string, number> = {};
    if (memberId != null) {
      params['memberId'] = memberId;
    }
    if (bookId != null) {
      params['bookId'] = bookId;
    }
    return this.api.get<Transaction[]>('/transactions', params);
  }

  getOpen(): Observable<Transaction[]> {
    return this.api.get<Transaction[]>('/transactions/open');
  }
}
