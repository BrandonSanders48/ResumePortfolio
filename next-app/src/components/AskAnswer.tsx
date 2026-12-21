"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readRecords } from "@/lib/ask-stream";
import type { Evidence, PreviousQuestion } from "@/lib/ask-evidence";

let enabledPromise: Promise<boolean> | null = null;

/** Whether the server has an Ollama backend configured (checked once per visit). */
export function isAskEnabled(): Promise<boolean> {
  enabledPromise ??= fetch("/api/ask")
    .then((r) => r.json())
    .then((d) => Boolean(d.enabled))
    .catch(() => false);
  return enabledPromise;
}

/** Heuristic for defaulting Enter to "Ask AI" instead of the top keyword match. */
export function looksLikeQuestion(q: string): boolean {
  const t = q.trim().toLowerCase();
  return t.endsWith("?") || /^(who|what|when|where|why|how|does|do|did|has|have|is|are|can|could|was|were|tell|which)\b/.test(t);
}

type Props = { question: string; onNavigate?: () => void; previous?: PreviousQuestion };

export default function AskAnswer({ question, onNavigate, previous }: Props) {
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<Evidence[]>([]);
  const [status, setStatus] = useState<"loading" | "streaming" | "done" | "error">("loading");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState("");
  const [followUp, setFollowUp] = useState<Props | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    async function ask() {
      const res = await fetch("/api/ask", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, previous }), signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "The AI is unavailable.");
      }
      for await (const msg of readRecords(res.body)) {
        if (ctrl.signal.aborted) return;
        if (msg.type === "sources") setSources(msg.sources);
        if (msg.type === "token") {
          setStatus("streaming");
          setAnswer(a => a + msg.text);
        }
        if (msg.type === "error") throw new Error(msg.message);
        if (msg.type === "done") {
          setStatus("done");
          return;
        }
      }
      throw new Error("The connection closed before the answer finished.");
    }
    ask().catch(err => {
      if (ctrl.signal.aborted) return;
      setError(err instanceof Error ? err.message : "Answer interrupted.");
      setStatus("error");
    });
    return () => ctrl.abort();
  }, [question, previous, attempt]);

  const cited = [...answer.matchAll(/\[(\d+)\]/g)].map(m => Number(m[1]));
  const supporting = sources.filter(s => cited.includes(s.id));
  const passages = supporting.length ? supporting : sources.slice(0, 1);
  return (
    <div className="px-4 py-4 text-left">
      {previous && <p className="mb-2 font-semibold text-sm">{question}</p>}
      {passages.length > 0 && (
        <div className="mb-3 border-l-2 border-accent pl-3 text-sm">
          <p className="mb-1 font-semibold">{supporting.length ? "Cited passages" : "Matching passage"}</p>
          {passages.map(source => {
            const href = source.path + (source.sectionId ? "#" + source.sectionId : "");
            const label = source.sectionTitle === source.pageLabel ? source.pageLabel : source.pageLabel + " · " + source.sectionTitle;
            return (
              <div key={source.id} className="mb-2">
                <span>[{source.id}] </span>
                {href ? <Link href={href} onClick={onNavigate} className="font-semibold text-accent underline">{label}</Link> : label}
                <blockquote className="mt-1 text-ink/75">{source.text}</blockquote>
              </div>
            );
          })}
        </div>
      )}
      <p className="text-xs font-semibold uppercase text-accent">AI answer</p>
      {answer && <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">
        {answer.split(/(\[\d+\])/).map((part, index) => {
          const source = sources.find(s => part === "[" + s.id + "]");
          if (!source?.path) return part;
          return <Link key={index} href={source.path + (source.sectionId ? "#" + source.sectionId : "")}
            onClick={onNavigate} aria-label={`Source ${source.id}: ${source.pageLabel}`}
            className="font-semibold text-accent underline">{part}</Link>;
        })}
      </p>}
      <div role="status" className="mt-2 text-sm text-ink/70">
        {status === "loading" && "Preparing an answer…"}
        {status === "error" && error}
      </div>
      {status === "error" && <button type="button" className="mt-2 btn-outline" onClick={() => {
        setAnswer("");
        setStatus("loading");
        setAttempt(n => n + 1);
      }}>Retry</button>}
      {status === "done" && !previous && !followUp && (
        <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={event => {
          event.preventDefault();
          const text = draft.trim();
          if (text.length < 3) return;
          const source = passages[0];
          setFollowUp({ question: text, previous: { question, path: source?.path ?? "", sectionId: source?.sectionId ?? null } });
        }}>
          <label className="flex-1 text-sm font-semibold">Ask a follow-up
            <input value={draft} onChange={e => setDraft(e.target.value)} minLength={3} maxLength={300} required
              className="mt-1 block w-full rounded border border-line px-2 py-1.5 font-normal" />
          </label>
          <button type="submit" disabled={draft.trim().length < 3} className="btn-outline disabled:opacity-50">Ask</button>
        </form>
      )}
      {followUp && <div className="mt-3 border-t border-line"><AskAnswer {...followUp} onNavigate={onNavigate} /></div>}
    </div>
  );
}
