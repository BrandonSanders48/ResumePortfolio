"use client";

import { useEffect, useRef, useState } from "react";
import Turnstile from "@/components/Turnstile";
import { resumeFiles, type ResumeFormat } from "@/lib/resume-formats";

type Status = "choose" | "loading" | "verify" | "downloading" | "done" | "error";

export default function ResumeDownloadModal({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [format, setFormat] = useState<ResumeFormat>("designed");
  const [siteKey, setSiteKey] = useState("");
  const [status, setStatus] = useState<Status>("choose");
  const [message, setMessage] = useState("");

  useEffect(() => {
    dialog.current?.showModal();
    return () => pending.current?.abort();
  }, []);

  function fail(text: string) {
    setMessage(text);
    setStatus("error");
  }

  async function download(selected: ResumeFormat, token: string, signal: AbortSignal) {
    setStatus("downloading");
    try {
      const response = await fetch("/api/resume-download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format: selected, token }),
        signal,
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || "Download failed.");
      }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = resumeFiles[selected];
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus("done");
    } catch (error) {
      if (!signal.aborted) fail(error instanceof Error ? error.message : "Download failed.");
    }
  }

  async function start(selected: ResumeFormat) {
    pending.current?.abort();
    const request = new AbortController();
    pending.current = request;
    setFormat(selected);
    setStatus("loading");
    try {
      const response = await fetch("/api/turnstile-config", {
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(10000)]),
      });
      if (!response.ok) throw new Error();
      const config = await response.json();
      if (config.siteKey === null) {
        await download(selected, "", request.signal);
      } else if (typeof config.siteKey === "string" && config.siteKey) {
        setSiteKey(config.siteKey);
        setStatus("verify");
      } else {
        throw new Error();
      }
    } catch {
      if (!request.signal.aborted) fail("Could not load download settings. Check your connection and try again.");
    }
  }

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="resumeDownloadLabel"
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-white p-6 text-ink shadow-2xl backdrop:bg-ink/40"
      onClick={(event) => {
        if (event.target !== dialog.current) return;
        const bounds = dialog.current.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
          dialog.current.close();
        }
      }}>
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="font-serif text-xl" id="resumeDownloadLabel">Download résumé</h2>
        <button type="button" onClick={() => dialog.current?.close()} className="text-sm underline">Close</button>
      </div>
      {status === "choose" && (
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={() => start("designed")}>Designed PDF</button>
          <button className="btn-outline" onClick={() => start("ats")}>ATS-friendly PDF</button>
        </div>
      )}
      <div role="status" className="text-sm text-ink/75">
        {status === "loading" && "Loading download settings…"}
        {status === "verify" && "Complete verification to download your PDF."}
        {status === "downloading" && "Preparing your PDF…"}
        {status === "done" && "Your PDF download has started."}
      </div>
      {status === "verify" && (
        <Turnstile siteKey={siteKey}
          onVerify={(token) => { if (pending.current) void download(format, token, pending.current.signal); }}
          onError={() => fail("Verification could not load. Please try again.")}
          onExpire={() => fail("Verification expired. Please try again.")}
        />
      )}
      {status === "error" && (
        <>
          <p role="alert" className="text-sm mb-4">{message}</p>
          <button className="btn-primary" onClick={() => start(format)}>Retry</button>
        </>
      )}
    </dialog>
  );
}
