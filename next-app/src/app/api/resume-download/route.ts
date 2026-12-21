import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { checkRateLimit } from "@/lib/rate-limit";
import { resumeFiles } from "@/lib/resume-formats";
import { readDoc } from "@/lib/editor-docs";
import { applyTokens } from "@/lib/editor-tokens";
import { combinePagesHtml } from "@/lib/editor-export";
import { renderPdf } from "@/lib/render-pdf";

// Share a single render among concurrent downloads until the editable source changes.
let cachedAts: { html: string; pdf: Promise<Uint8Array> } | undefined;

async function atsPdf() {
  const source = await readDoc("Resume - ATS-Friendly.html");
  if (!source.trim()) throw new Error("Missing ATS resume");
  const html = applyTokens(source, "", "");
  if (cachedAts?.html === html) return cachedAts.pdf;
  const origin = `http://127.0.0.1:${process.env.PORT || 3000}`;
  const pdf = renderPdf(combinePagesHtml([{ html }], origin));
  cachedAts = { html, pdf };
  try {
    return await pdf;
  } catch (error) {
    if (cachedAts?.pdf === pdf) cachedAts = undefined;
    throw error;
  }
}

const DOWNLOAD_LIMIT = 15;
const DOWNLOAD_WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  const remoteIp = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "unknown";
  const rateCheck = checkRateLimit(`resume-download:${remoteIp}`, DOWNLOAD_LIMIT, DOWNLOAD_WINDOW_MS);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { success: false, message: "Too many attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSeconds) } }
    );
  }

  let body: { token?: string; format?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request." }, { status: 400 });
  }

  const format = body?.format ?? "designed";
  if (format !== "designed" && format !== "ats") {
    return NextResponse.json({ message: "Unknown resume format." }, { status: 400 });
  }
  const verified = await verifyTurnstileToken(typeof body?.token === "string" ? body.token.trim() : "", remoteIp);
  if (!verified) {
    return NextResponse.json(
      { success: false, message: "Verification check failed. Please try again." },
      { status: 400 }
    );
  }

  let bytes: Uint8Array;
  try {
    bytes = format === "ats"
      ? await atsPdf()
      : await fs.readFile(path.join(process.cwd(), "public", "files", resumeFiles.designed));
  } catch {
    return NextResponse.json({ success: false, message: "Could not prepare the requested PDF." }, { status: format === "ats" ? 503 : 404 });
  }

  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${resumeFiles[format]}"`,
    },
  });
}
