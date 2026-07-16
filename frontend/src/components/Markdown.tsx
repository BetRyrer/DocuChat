import ReactMarkdown from "react-markdown";

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-sm prose-slate mt-1 max-w-none rounded-lg bg-slate-50 p-4 dark:prose-invert dark:bg-slate-950/50">
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}
