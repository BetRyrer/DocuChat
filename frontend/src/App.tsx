import { useState } from "react";
import { UploadForm } from "./components/UploadForm";
import { SummaryPanel } from "./components/SummaryPanel";
import { AskPanel } from "./components/AskPanel";
import { ErrorBanner } from "./components/ErrorBanner";
import { uploadDocument, summarizeDocument, askQuestion } from "./api";
import type { DocumentUploadResponse } from "./types";

function App() {
  const [doc, setDoc] = useState<DocumentUploadResponse | null>(null);
  const [error, setError] = useState("");

  function handleUploaded(newDoc: DocumentUploadResponse) {
    setError("");
    setDoc(newDoc);
  }

  function handleReset() {
    setError("");
    setDoc(null);
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-indigo-50 via-white to-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-12">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            DocuChat
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Uploade un document, obtiens un résumé, pose tes questions.
          </p>
        </header>

        {error && (
          <ErrorBanner message={error} onDismiss={() => setError("")} />
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
          <div className="flex flex-col gap-5">
            <UploadForm
              doc={doc}
              onUploaded={handleUploaded}
              onReset={handleReset}
              onError={setError}
              uploadDocument={uploadDocument}
            />

            {doc && (
              <SummaryPanel
                key={doc.id}
                doc={doc}
                onError={setError}
                summarizeDocument={summarizeDocument}
              />
            )}
          </div>

          {doc && (
            <AskPanel
              key={doc.id}
              doc={doc}
              onError={setError}
              askQuestion={askQuestion}
            />
          )}
        </div>

        <footer className="mt-10 text-center text-xs text-slate-400 dark:text-slate-600">
          Propulsé par Google Gemini · FastAPI · React
        </footer>
      </div>
    </div>
  );
}

export default App;
