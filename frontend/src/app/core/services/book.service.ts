import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Book, BookCreateRequest, BookUpdateRequest } from '../models/book.model';

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly api = inject(ApiService);

  getAll(q?: string): Observable<Book[]> {
    return this.api.get<Book[]>('/books', q ? { q } : undefined);
  }

  getById(id: number): Observable<Book> {
    return this.api.get<Book>(`/books/${id}`);
  }

  create(body: BookCreateRequest): Observable<Book> {
    return this.api.post<Book>('/books', body);
  }

  update(id: number, body: BookUpdateRequest): Observable<Book> {
    return this.api.put<Book>(`/books/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/books/${id}`);
  }
}
