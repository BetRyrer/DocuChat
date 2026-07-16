import { useState, type DragEvent } from "react";
import { Card } from "./Card";
import { Spinner } from "./Spinner";
import type { DocumentUploadResponse } from "../types";

interface UploadFormProps {
  doc: DocumentUploadResponse | null;
  onUploaded: (doc: DocumentUploadResponse) => void;
  onReset: () => void;
  onError: (message: string) => void;
  uploadDocument: (file: File) => Promise<DocumentUploadResponse>;
}

export function UploadForm({
  doc,
  onUploaded,
  onReset,
  onError,
  uploadDocument,
}: UploadFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  function pickFile(candidate: File | undefined | null) {
    if (!candidate) return;
    const ext = candidate.name.split(".").pop()?.toLowerCase();
    if (ext !== "pdf" && ext !== "txt") {
      onError("Seuls les fichiers .pdf et .txt sont acceptés.");
      return;
    }
    setFile(candidate);
  }

  function handleDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragActive(false);
    pickFile(e.dataTransfer.files?.[0]);
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadDocument(file);
      onUploaded(uploaded);
      setFile(null);
    } catch (e) {
      onError(e instanceof Error ? e.message : "Erreur lors de l'upload.");
    } finally {
      setUploading(false);
    }
  }

  if (doc) {
    return (
      <Card step={1} title="Document" done>
        <div className="flex items-center justify-between gap-3 rounded-lg bg-emerald-50 px-4 py-3 dark:bg-emerald-950/30">
          <p className="truncate text-sm text-emerald-800 dark:text-emerald-300">
            <span className="font-medium">{doc.filename}</span>
          </p>
          <button
            onClick={onReset}
            className="shrink-0 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Changer de document
          </button>
        </div>
      </Card>
    );
  }

  return (
    <Card step={1} title="Uploader un document">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
          dragActive
            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30"
            : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50"
        }`}
      >
        <svg
          className="size-6 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 16V4m0 0L7 9m5-5l5 5M5 16v2a2 2 0 002 2h10a2 2 0 002-2v-2"
          />
        </svg>
        <span className="text-sm text-slate-600 dark:text-slate-300">
          {file ? (
            <span className="font-medium text-slate-800 dark:text-slate-100">
              {file.name}
            </span>
          ) : (
            <>
              Glisse un fichier ici, ou{" "}
              <span className="text-indigo-600 dark:text-indigo-400">
                parcourir
              </span>
            </>
          )}
        </span>
        <span className="text-xs text-slate-400">PDF ou TXT</span>
        <input
          type="file"
          accept=".pdf,.txt"
          className="hidden"
          onChange={(e) => pickFile(e.target.files?.[0])}
        />
      </label>

      <button
        onClick={handleUpload}
        disabled={!file || uploading}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
      >
        {uploading && <Spinner />}
        {uploading ? "Envoi..." : "Uploader"}
      </button>
    </Card>
  );
}
