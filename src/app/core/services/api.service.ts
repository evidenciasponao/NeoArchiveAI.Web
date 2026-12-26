import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  get<T>(endpoint: string) {
    return this.http.get<T>(`${this.apiUrl}/${endpoint}`);
  }

  post<T>(endpoint: string, body: unknown) {
    return this.http.post<T>(
      `${this.apiUrl}/${endpoint}`,
      body
    );
  }

  put<T>(endpoint: string, body: unknown) {
    return this.http.put<T>(
      `${this.apiUrl}/${endpoint}`,
      body
    );
  }

  delete<T>(endpoint: string) {
    return this.http.delete<T>(
      `${this.apiUrl}/${endpoint}`
    );
  }

  getBlob(endpoint: string) {
    return this.http.get(
      `${this.apiUrl}/${endpoint}`,
      { responseType: 'blob' }
    );
  }
}
