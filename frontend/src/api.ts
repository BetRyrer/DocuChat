import type {
  AskResponse,
  ApiErrorBody,
  DocumentUploadResponse,
  SummarizeResponse,
} from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  // Le backend peut renvoyer une erreur non-JSON (ex: 500 brut) ; on évite de
  // planter sur res.json() dans ce cas et on donne un message lisible.
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new Error(`Erreur serveur (HTTP ${res.status}).`);
  }

  if (!res.ok) {
    const detail = (body as ApiErrorBody)?.detail;
    throw new Error(detail || `Erreur serveur (HTTP ${res.status}).`);
  }

  return body as T;
}

export async function uploadDocument(
  file: File,
): Promise<DocumentUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/upload`, {
    method: "POST",
    body: formData,
  });
  return parseJsonOrThrow<DocumentUploadResponse>(res);
}

export async function summarizeDocument(
  documentId: number,
): Promise<SummarizeResponse> {
  const res = await fetch(`${API_URL}/summarize/${documentId}`, {
    method: "POST",
  });
  return parseJsonOrThrow<SummarizeResponse>(res);
}

export async function askQuestion(
  documentId: number,
  question: string,
): Promise<AskResponse> {
  const res = await fetch(`${API_URL}/ask/${documentId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  return parseJsonOrThrow<AskResponse>(res);
}
