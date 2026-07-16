import { useState } from "react";
import { Card } from "./Card";
import { Spinner } from "./Spinner";
import { Markdown } from "./Markdown";
import type { DocumentUploadResponse } from "../types";

interface SummaryPanelProps {
  doc: DocumentUploadResponse;
  onError: (message: string) => void;
  summarizeDocument: (documentId: number) => Promise<{ summary: string }>;
}

export function SummaryPanel({
  doc,
  onError,
  summarizeDocument,
}: SummaryPanelProps) {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSummarize() {
    setLoading(true);
    try {
      const res = await summarizeDocument(doc.id);
      setSummary(res.summary);
    } catch (e) {
      onError(e instanceof Error ? e.message : "Erreur lors du résumé.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card step={2} title="Résumer" done={!!summary}>
      <button
        onClick={handleSummarize}
        disabled={loading}
        className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
      >
        {loading && <Spinner />}
        {loading ? "Génération..." : summary ? "Régénérer" : "Résumer le document"}
      </button>
      {summary && <Markdown>{summary}</Markdown>}
    </Card>
  );
}
