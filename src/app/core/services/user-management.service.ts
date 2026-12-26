import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import {
  CreateUserRequest,
  CreateUserResponse,
  ManagedUserResponse,
  UpdateUserRequest,
  UsersResponse
} from '../models/user-management.model';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class UserManagementService {
  private readonly api = inject(ApiService);
  private readonly endpoint = 'users';

  getUsers(): Observable<UsersResponse> {
    return this.api.get<UsersResponse>(this.endpoint);
  }

  getUserById(id: string): Observable<ManagedUserResponse> {
    return this.api.get<ManagedUserResponse>(`${this.endpoint}/${id}`);
  }

  createUser(request: CreateUserRequest): Observable<CreateUserResponse> {
    return this.api.post<CreateUserResponse>(this.endpoint, request);
  }

  updateUser(
    id: string,
    request: UpdateUserRequest
  ): Observable<ManagedUserResponse> {
    return this.api.put<ManagedUserResponse>(`${this.endpoint}/${id}`, request);
  }

  deleteUser(id: string): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }
}
