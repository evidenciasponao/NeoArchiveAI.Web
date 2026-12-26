
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { Document } from '../models/document.model';
import { OcrResponse } from '../models/ocr-response.model';
import { AiAnalysisResponse } from '../models/ai-analysis.model';

export interface UpdateDocumentRequest {
  title: string;
  description: string;
  categoryId: string;
}

@Injectable({
  providedIn: 'root'
})
export class DocumentService {

  private readonly api = inject(ApiService);
  private readonly endpoint = 'Documents';

  getDocuments(): Observable<Document[]> {
    return this.api.get<Document[]>(this.endpoint);
  }

  getDocumentById(id: string): Observable<Document> {
    return this.api.get<Document>(`${this.endpoint}/${id}`);
  }

  extractText(documentId: string): Observable<OcrResponse> {
    return this.api.post<OcrResponse>(`Ocr/${documentId}`, null);
  }

  analyzeDocument(documentId: string): Observable<AiAnalysisResponse> {
    return this.api.post<AiAnalysisResponse>(
      `ai/analyze/${documentId}`,
      null
    );
  }

  uploadDocument(
    file: File,
    title: string,
    description: string,
    categoryId: string,
    uploadedBy: string
  ): Observable<Document> {

    const formData = new FormData();

    formData.append('File', file);
    formData.append('Title', title);
    formData.append('Description', description);
    formData.append('CategoryId', categoryId);
    formData.append('UploadedBy', uploadedBy);

    return this.api.post<Document>(this.endpoint, formData);
  }

  updateDocument(
    id: string,
    request: UpdateDocumentRequest
  ): Observable<void> {

    return this.api.put<void>(`${this.endpoint}/${id}`, request);
  }

  deleteDocument(id: string): Observable<void> {
    return this.api.delete<void>(`${this.endpoint}/${id}`);
  }

  downloadDocument(id: string): Observable<Blob> {
    return this.api.getBlob(`${this.endpoint}/${id}/download`);
  }
}
