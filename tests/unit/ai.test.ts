import { afterEach, describe, expect, it, vi } from "vitest";
import { buildKnowledgeBase } from "@/lib/ai/knowledge";
import { retrieveLexical, tokenize } from "@/lib/ai/retrieve";
import { buildLocalAnswer } from "@/lib/ai/local-answer";
import { resolveProvider } from "@/lib/ai/provider";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { projects, samplePhotos, photos } from "@/config/portfolio";

describe("knowledge base and retrieval", () => {
  const docs = buildKnowledgeBase();

  it("contains docs for profile, education, skills and every project", () => {
    expect(docs.some((d) => d.id === "profile")).toBe(true);
    expect(docs.some((d) => d.id === "education-diploma-cse")).toBe(true);
    expect(docs.some((d) => d.id === "education-btech-cse")).toBe(true);
    for (const p of projects) expect(docs.some((d) => d.id === `project-${p.slug}`)).toBe(true);
    expect(docs.every((d) => d.text.length > 20 && d.href.startsWith("/"))).toBe(true);
  });

  it("retrieves the internship and restored credentials", () => {
    expect(retrieveLexical("TECNINIT internship")[0].text).toContain("Hyderabad");
    const record = retrieveLexical("Vanderbilt certification")[0];
    expect(record.text).toContain("Advanced Prompt Engineering");
    expect(record.text).toContain("Agile Software Engineering");
    expect(record.text).toContain("Database Management Systems");
    expect(record.text).toContain("Google Cloud");
  });

  it("finds the right project for ShareX questions and ranks featured ShareX for 'best project'", () => {
    const sharex = retrieveLexical("Explain ShareX.");
    expect(sharex[0].id).toBe("project-sharex");
    const best = retrieveLexical("Show me his best project.");
    expect(best[0].id).toBe("project-sharex");
  });

  it("retrieves skills, education and profile documents", () => {
    expect(retrieveLexical("What programming languages does he know?")[0].kind).toBe("skill");
    expect(retrieveLexical("Where did he study B.Tech?")[0].href).toContain("#education");
    const who = retrieveLexical("Who is Uday?");
    expect(who.some((d) => d.id === "profile")).toBe(true);
  });

  it("supports common Telugu and Hindi question words via query hints", () => {
    const te = retrieveLexical("ఉదయ్ ఎవరు?");
    expect(te.some((d) => d.id === "profile")).toBe(true);
    const hi = retrieveLexical("उदय कौन है?");
    expect(hi.some((d) => d.id === "profile")).toBe(true);
    const teSkills = retrieveLexical("ఉదయ్‌కు ఏ ప్రోగ్రామింగ్ భాషలు తెలుసు?");
    expect(teSkills.length).toBeGreaterThan(0);
  });

  it("returns nothing for unrelated gibberish instead of guessing", () => {
    expect(retrieveLexical("zzzqxv flurbledunk")).toEqual([]);
  });

  it("tokenizer drops stopwords and stems plurals", () => {
    const tokens = tokenize("What are the programming languages?");
    expect(tokens).not.toContain("the");
    expect(tokens).not.toContain("what");
    expect(tokens).toContain("language");
  });
});

describe("local fallback answers", () => {
  it("labels itself and answers only from fetched docs", () => {
    const docs = retrieveLexical("Explain ShareX.");
    const answer = buildLocalAnswer("Explain ShareX.", docs, "en");
    expect(answer).toContain("ShareX");
    expect(answer).toContain("In Development");
  });

  it("admits when no approved context exists", () => {
    const answer = buildLocalAnswer("zzzqxv flurbledunk", [], "en");
    expect(answer).toContain("UDAY.AI");
    expect(answer).toContain("won't guess");
  });

  it("gives an overview for profile questions in all three locales", () => {
    const profileDocs = retrieveLexical("Who is Uday?");
    for (const locale of ["en", "te", "hi"] as const) {
      const answer = buildLocalAnswer("Who is Uday?", profileDocs, locale);
      expect(answer.length).toBeGreaterThan(80);
      expect(answer).toContain("B.Tech");
      if (locale === "en") {
        expect(answer).toContain("Aditya University");
        expect(answer).toContain("Uday Sai Reddy");
      }
    }
  });

  it("never claims to be Uday or a human", () => {
    const docs = retrieveLexical("Who is Uday?");
    expect(buildLocalAnswer("Who is Uday?", docs, "en")).toContain("UDAY.AI");
  });
});

describe("AI provider configuration", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns null (local mode) when no provider key is configured", () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(resolveProvider()).toBeNull();
  });

  it("prefers Gemini when GEMINI_API_KEY is set and OpenAI otherwise", () => {
    vi.stubEnv("GEMINI_API_KEY", "test-gemini-key");
    vi.stubEnv("OPENAI_API_KEY", "test-openai-key");
    expect(resolveProvider()?.mode).toBe("gemini");
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(resolveProvider()?.mode).toBe("openai");
  });
});

describe("rate limiter", () => {
  it("blocks after the limit and reports a retry delay", () => {
    const key = `test-${Date.now()}-${Math.random()}`;
    for (let i = 0; i < 3; i++) expect(checkRateLimit(key, 3, 10_000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 3, 10_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});

describe("content honesty guardrails", () => {
  it("keeps real photos empty until originals are supplied and labels every fallback plate as a sample", () => {
    expect(photos).toEqual([]);
    expect(samplePhotos.length).toBeGreaterThan(0);
    expect(samplePhotos.every((p) => p.isSample && p.src.startsWith("/photography/samples/"))).toBe(true);
  });

  it("has one featured project and unique slugs", () => {
    expect(projects.filter((p) => p.featured)).toHaveLength(1);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  });

  it("only lists verified GitHub or demo URLs", () => {
    for (const p of projects) {
      if (p.github) expect(p.github).toMatch(/^https:\/\/github\.com\/udaysaireddy18\//);
      if (p.demo) expect(p.demo).toMatch(/^https:\/\//);
    }
  });
});
