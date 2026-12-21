// Server-side text corpus of the public pages, for grounding "Ask AI"
// answers. Built by fetching the site's own rendered pages (so it always
// matches what visitors see) and cached in memory for an hour.

import { vendorGroups } from "@/lib/content";

import type { CorpusLine } from "./ask-evidence";

const PAGES: { path: string; label: string }[] = [
  { path: "/", label: "Home" },
  { path: "/highlights", label: "Highlights" },
  { path: "/projects", label: "Projects" },
  { path: "/projects/vmware-to-proxmox", label: "VMware to Proxmox migration case study" },
  { path: "/volunteer", label: "Volunteer" },
];

const CACHE_MS = 60 * 60 * 1000; // Refresh rendered evidence hourly.
let cache: { at: number; lines: CorpusLine[] } | null = null;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", middot: "·", mdash: "—", ndash: "–", hellip: "…" };

function decode(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

function htmlToLines(html: string): string[] {
  const text = html
    .replace(/<(script|style|svg|iframe|noscript|form|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|h[1-6]|div|td|th|dt|dd|figcaption|button|a)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  return decode(text)
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 1); // keep two-letter names like "CC"
}

/**
 * Removes elements marked data-search-ignore (e.g. the homepage search bar
 * and its suggestion chips) by matching their opening tag to its close.
 */
function stripIgnored(html: string): string {
  for (;;) {
    const attr = html.search(/\sdata-search-ignore(?:=""|\b)/);
    if (attr < 0) return html;
    const start = html.lastIndexOf("<", attr);
    const tag = html.slice(start + 1).match(/^[a-z0-9]+/i)?.[0];
    if (!tag) return html;
    const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
    re.lastIndex = start;
    let depth = 0;
    let end = -1;
    for (let m = re.exec(html); m; m = re.exec(html)) {
      depth += m[1] ? -1 : 1;
      if (depth === 0) {
        end = m.index + m[0].length;
        break;
      }
    }
    if (end < 0) return html;
    html = html.slice(0, start) + html.slice(end);
  }
}

/** Splits a page's <main> into sections (by <section id> / <header id>) and extracts their text. */
function extractPage(html: string, path: string, pageLabel: string): CorpusLine[] {
  const start = html.search(/<main\b[^>]*id="content"/i);
  const end = html.lastIndexOf("</main>");
  const main = stripIgnored(start >= 0 && end > start ? html.slice(start, end) : html);
  const parts = main.split(/(?=<(?:section|header)\b[^>]*\bid=")/i);
  const lines: CorpusLine[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const idMatch = part.match(/^<(section|header)\b[^>]*\bid="([^"]+)"/i);
    const sectionId = idMatch?.[2] ?? null;
    const h2 = part.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
    const sectionTitle = idMatch?.[1].toLowerCase() === "header" ? "Intro" : h2 ? htmlToLines(h2[1]).join(" ") : pageLabel;
    for (const text of htmlToLines(part)) {
      const key = `${sectionId}|${text}`;
      if (seen.has(key)) continue;
      seen.add(key);
      lines.push({ path, pageLabel, sectionId, sectionTitle, text });
    }
  }
  return lines;
}

/**
 * Fetches the public pages from this same server. The visitor's cookies are
 * forwarded so the site gate (when enabled) lets the request through.
 */
export async function getCorpus(cookie: string | null): Promise<CorpusLine[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.lines;
  const base = `http://127.0.0.1:${process.env.PORT || 3000}`;
  const pages = await Promise.all(
    PAGES.map(async ({ path, label }) => {
      const res = await fetch(base + path, {
        headers: cookie ? { cookie } : {},
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`Corpus fetch ${path} -> ${res.status}`);
      return extractPage(await res.text(), path, label);
    })
  );
  const lines = pages.flat();
  for (const group of vendorGroups) {
    lines.push({ path: "/", pageLabel: "Home", sectionId: "skills", sectionTitle: "Platforms and vendors",
      text: group.title + ": " + group.vendors.map((v) => v.name).join(", ") });
  }
  cache = { at: Date.now(), lines };
  return lines;
}
