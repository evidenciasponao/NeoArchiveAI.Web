export interface AiAnalysisResult {
  summary: string;
  keywords: string[];
  suggestedCategory: string;
  tags: string[];
  confidence: number;
}

export interface AiAnalysisResponse {
  documentId: string;
  analysis: AiAnalysisResult;
}
