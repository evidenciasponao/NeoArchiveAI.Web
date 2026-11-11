import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { Category, CategoryRequest } from '../models/category.model';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private readonly api = inject(ApiService);
  private readonly endpoint = 'categories';

  getCategories(): Observable<Category[]> {
    return this.api.get<Category[]>(this.endpoint);
  }

  getCategoryById(id: string): Observable<Category> {
    return this.api.get<Category>(`${this.endpoint}/${id}`);
  }

  createCategory(request: CategoryRequest): Observable<Category> {
    return this.api.post<Category>(this.endpoint, request);
  }

  updateCategory(id: string, request: CategoryRequest): Observable<Category> {
    return this.api.put<Category>(`${this.endpoint}/${id}`, request);
  }

  deleteCategory(id: string): Observable<{ id: string }> {
    return this.api.delete<{ id: string }>(`${this.endpoint}/${id}`);
  }
}
