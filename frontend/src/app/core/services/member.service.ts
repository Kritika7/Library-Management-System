import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Member, MemberCreateRequest, MemberUpdateRequest } from '../models/member.model';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private readonly api = inject(ApiService);

  getAll(): Observable<Member[]> {
    return this.api.get<Member[]>('/members');
  }

  getActive(): Observable<Member[]> {
    return this.api.get<Member[]>('/members/active');
  }

  getById(id: number): Observable<Member> {
    return this.api.get<Member>(`/members/${id}`);
  }

  create(body: MemberCreateRequest): Observable<Member> {
    return this.api.post<Member>('/members', body);
  }

  update(id: number, body: MemberUpdateRequest): Observable<Member> {
    return this.api.put<Member>(`/members/${id}`, body);
  }

  deactivate(id: number): Observable<Member> {
    return this.api.patch<Member>(`/members/${id}/deactivate`);
  }
}
