import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";

function request(body: unknown, ip: string) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

describe("POST /api/contact", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.stubEnv("CONTACT_WEBHOOK_URL", "");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("rejects invalid payloads with a helpful field error", async () => {
    const res = await POST(request({ name: "A", email: "nope", subject: "Hi", message: "short" }, "10.0.0.1"));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.ok).toBe(false);
    expect(typeof data.error).toBe("string");
  });

  it("rejects malformed JSON", async () => {
    const res = await POST(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
        body: "{not json",
      }),
    );
    expect(res.status).toBe(400);
  });

  it("silently accepts honeypot submissions without delivering", async () => {
    const res = await POST(
      request(
        {
          name: "Bot",
          email: "bot@example.com",
          subject: "Spam",
          message: "Buy cheap widgets at example dot com",
          website: "https://spam.example",
          startedAt: Date.now() - 5000,
        },
        "10.0.0.3",
      ),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.delivered).toBe(true);
  });

  it("falls back to an honest validated mailto hand-off when no inbox is configured", async () => {
    const res = await POST(
      request(
        {
          name: "Recruiter",
          email: "recruiter@example.com",
          subject: "Internship",
          message: "Hello Uday, I would love to talk about an internship opportunity.",
          website: "",
          startedAt: Date.now() - 5000,
        },
        "10.0.0.4",
      ),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.delivered).toBe(false);
    expect(data.mailto).toMatch(/^mailto:udaysaireddy181@gmail\.com\?subject=Internship/);
    expect(data.message).toContain("not connected yet");
  });

  it("rejects link-stuffed messages", async () => {
    const res = await POST(
      request(
        {
          name: "Spammer",
          email: "spam@example.com",
          subject: "Links",
          message: "http://a.com http://b.com http://c.com http://d.com http://e.com",
          website: "",
          startedAt: Date.now() - 5000,
        },
        "10.0.0.5",
      ),
    );
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toMatch(/links/i);
  });

  it("rate-limits after repeated requests from the same client", async () => {
    const ip = "10.0.0.6";
    const body = {
      name: "Recruiter",
      email: "recruiter@example.com",
      subject: "Hello",
      message: "A perfectly reasonable message that passes validation.",
      website: "",
      startedAt: Date.now() - 5000,
    };
    let lastStatus = 0;
    for (let i = 0; i < 7; i++) {
      const res = await POST(request(body, ip));
      lastStatus = res.status;
      if (lastStatus === 429) break;
    }
    expect(lastStatus).toBe(429);
  });
});
