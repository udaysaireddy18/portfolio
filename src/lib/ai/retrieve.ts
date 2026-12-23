import { buildKnowledgeBase, type KnowledgeDoc } from "@/lib/ai/knowledge";

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being", "am", "do", "does", "did", "of", "to", "in", "on",
  "for", "with", "about", "and", "or", "but", "if", "then", "than", "that", "this", "these", "those", "it", "its", "he",
  "she", "him", "his", "her", "they", "them", "their", "we", "you", "your", "i", "me", "my", "what", "which", "who",
  "whom", "whose", "where", "when", "why", "how", "can", "could", "would", "should", "will", "shall", "may", "might",
  "have", "has", "had", "please", "tell", "show", "give", "explain", "describe", "summarize", "summarise", "some",
  "any", "there", "here", "from", "at", "by", "as", "into", "like", "know", "knows", "currently", "now", "more", "most",
]);

/**
 * Local retrieval runs without a translation model, so common Telugu and Hindi
 * words are expanded to English search terms. This keeps the no-key fallback
 * useful for te/hi visitors instead of returning "no information".
 */
const MULTILINGUAL_HINTS: [RegExp, string][] = [
  [/ఉదయ్|ఉదయ|మేడపతి|उदय|मेडापाटी|uday/i, "uday"],
  [/ఎవరు|कौन|who/i, "who profile"],
  [/విద్య|చదువు|చదువుతున్న|शिक्षा|पढ़ाई|education/i, "education study"],
  [/నైపుణ్య|कौशल|स्किल|skill/i, "skills"],
  [/ప్రాజెక్ట|प्रोजेक्ट|परियोजना|project/i, "project"],
  [/ఫోటో|तस्वीर|फ़ोटो|फोटोग्राफी|photo/i, "photography gallery"],
  [/సంప్రదింప|సంప్రదించ|ईमेल|संपर्क|ఈమెయిల్|email|contact/i, "contact email"],
  [/భాష|प्रोग्रामिंग|भाषा|programming/i, "programming languages"],
  [/డేటాబేస|डेटाबेस|database/i, "database"],
  [/రెజ్యూమ|रिज़्यूम|बायोडाटा|resume|cv/i, "resume"],
  [/సర్టిఫికెట|प्रमाणपत्र|सर्टिफिकेट|certificate/i, "certificates certification"],
  [/నేర్చుక|सीख|learning|learn/i, "learning currently"],
  [/ఉత్తమ|बेहतर|सबसे अच्छ|best|featured/i, "best featured"],
  [/వివరించ|समझाइए|explain|describe/i, "explain detail"],
];

function multilingualHints(text: string): string[] {
  const out: string[] = [];
  for (const [pattern, term] of MULTILINGUAL_HINTS) {
    if (pattern.test(text)) out.push(...term.split(" "));
  }
  return out;
}

export function tokenize(text: string): string[] {
  const base = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9+#.]+/)
    .map((t) => t.replace(/^[.]+|[.]+$/g, ""))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map((t) => (t.length > 4 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t));
  const hints = multilingualHints(text).filter((t) => t.length > 1 && !STOPWORDS.has(t));
  return [...base, ...hints];
}

export interface RetrievedDoc extends KnowledgeDoc {
  score: number;
}

export function retrieveLexical(query: string, limit = 4, base: KnowledgeDoc[] = buildKnowledgeBase()): RetrievedDoc[] {
  const tokens = [...new Set(tokenize(query))];
  if (tokens.length === 0) return [];
  const lowerQuery = query.toLowerCase();
  const wantsBest =
    /\b(best|featured|top|main|strongest)\b/.test(lowerQuery) || tokens.includes("best") || tokens.includes("featured");

  const scored = base.map((doc) => {
    const title = doc.title.toLowerCase();
    const tags = doc.tags.join(" ").toLowerCase();
    const body = doc.text.toLowerCase();
    let score = 0;
    for (const token of tokens) {
      if (title.includes(token)) score += 5;
      if (tags.includes(token)) score += 4;
      const matches = body.split(token).length - 1;
      if (matches > 0) score += Math.min(matches, 4) * 1.4;
    }
    // Exact phrase bonus
    if (lowerQuery.length > 6 && (title.includes(lowerQuery) || body.includes(lowerQuery))) score += 2;
    if (wantsBest && doc.id === "project-sharex") score += 20;
    if (wantsBest && doc.kind === "project" && doc.id !== "project-sharex") score += 1;
    // Slight preference for concise canonical docs on ties — only for real matches.
    if (score > 0 && (doc.kind === "profile" || doc.kind === "project")) score += 0.3;
    return { ...doc, score };
  });

  return scored
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function buildContext(docs: KnowledgeDoc[]): string {
  return docs
    .map((doc, i) => `[${i + 1}] ${doc.title}\nURL: ${doc.href}\n${doc.text}`)
    .join("\n\n---\n\n");
}
