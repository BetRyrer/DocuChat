import { useState } from "react";
import { Card } from "./Card";
import { Spinner } from "./Spinner";
import { Markdown } from "./Markdown";
import type { DocumentUploadResponse } from "../types";

interface QaExchange {
  question: string;
  answer: string;
}

interface AskPanelProps {
  doc: DocumentUploadResponse;
  onError: (message: string) => void;
  askQuestion: (
    documentId: number,
    question: string,
  ) => Promise<{ answer: string }>;
}

export function AskPanel({ doc, onError, askQuestion }: AskPanelProps) {
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<QaExchange[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleAsk() {
    const q = question.trim();
    if (!q) return;
    setLoading(true);
    try {
      const res = await askQuestion(doc.id, q);
      setHistory((prev) => [...prev, { question: q, answer: res.answer }]);
      setQuestion("");
    } catch (e) {
      onError(e instanceof Error ? e.message : "Erreur lors de la question.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card step={3} title="Poser une question" done={history.length > 0}>
      <div className="flex h-130 flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {history.length === 0 ? (
            <p className="text-sm text-slate-400 dark:text-slate-500">
              Les questions et réponses apparaîtront ici.
            </p>
          ) : (
            history.map((exchange, i) => (
              <div key={i}>
                <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
                  {exchange.question}
                </p>
                <Markdown>{exchange.answer}</Markdown>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 flex gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
          <input
            type="text"
            placeholder="Votre question..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAsk()}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <button
            onClick={handleAsk}
            disabled={!question.trim() || loading}
            className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
          >
            {loading && <Spinner />}
            {loading ? "..." : "Demander"}
          </button>
        </div>
      </div>
    </Card>
  );
}
