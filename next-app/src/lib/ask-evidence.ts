export type CorpusLine = {
  path: string;
  pageLabel: string;
  sectionId: string | null;
  sectionTitle: string;
  text: string;
};

export type Evidence = CorpusLine & { id: number };
export type PreviousQuestion = { question: string; path: string; sectionId: string | null };

const stop = new Set("a an and are as at be been but by can could did do does for from had has have he her him his how i if in into is it its me my of on or our she so than that the their them then there these they this to was we were what when where which who whom why will with would you your brandon sanders about any ever tell much".split(" "));

function terms(text: string) {
  return [...new Set(text.toLowerCase().split(/[^a-z0-9+#]+/).filter(t => t.length > 1 && !stop.has(t))
    .map(t => t.length > 5 ? t.replace(/(ations?|ing|ed|es|s)$/, "") : t))];
}

export function retrieve(lines: CorpusLine[], question: string, previous?: PreviousQuestion, budget = 10000) {
  const current = terms(question);
  if (/\bsav(?:e|ed|ings)\b/i.test(question)) current.push("cost", "licens");
  if (/\brole|responsibilit/i.test(question)) current.push("owned", "responsib", " led", "carried out");
  const prior = previous ? terms(previous.question) : [];
  const text = lines.map(line => line.text.toLowerCase());
  const weights = new Map([...new Set([...current, ...prior])].map(t =>
    [t, Math.log(1 + lines.length / (1 + text.filter(s => s.includes(t)).length))]));
  const scored = lines.map((line, i) => {
    const title = (line.pageLabel + " " + line.sectionTitle).toLowerCase();
    function score(tokens: string[]) {
      return tokens.reduce((sum, t) => sum + (weights.get(t) ?? 0) *
        ((text[i].includes(t) ? 1 : 0) + (title.includes(t) ? 0.85 : 0)), 0);
    }
    const sameSection = previous && line.path === previous.path && line.sectionId === previous.sectionId;
    const relevance = score(current) + score(prior) * 0.5 + (sameSection ? 3 : 0);
    return { line, score: relevance * (line.text.length < 50 ? 0.35 : 1) };
  }).filter(entry => entry.score > 0).sort((a, b) => b.score - a.score);

  const ranked = scored.map(entry => entry.line);
  const best = ranked[0];
  // Include neighboring facts for lists and badges whose names don't repeat the query.
  const neighbors = best ? lines.filter(l => l.path === best.path && l.sectionId === best.sectionId) : [];
  const fallback = lines.filter(l => (l.path === "/" && l.sectionId === "about") || l.path === "");
  const sources: Evidence[] = [];
  const seen = new Set<string>();
  for (const line of [...ranked.slice(0, 12), ...neighbors, ...ranked.slice(12), ...fallback]) {
    if (seen.has(line.text)) continue;
    const id = sources.length + 1;
    const passage = formatEvidence({ ...line, id });
    if (passage.length + 1 > budget) continue;
    budget -= passage.length + 1;
    seen.add(line.text);
    sources.push({ ...line, id });
  }
  return sources;
}

export function formatEvidence(source: Evidence) {
  return `[${source.id}] ${source.pageLabel} — ${source.sectionTitle}: ${source.text}`;
}
