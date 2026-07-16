export interface DocumentUploadResponse {
  id: number;
  filename: string;
}

export interface SummarizeResponse {
  document_id: number;
  filename: string;
  summary: string;
}

export interface AskResponse {
  document_id: number;
  filename: string;
  question: string;
  answer: string;
}

export interface ApiErrorBody {
  detail?: string;
}
