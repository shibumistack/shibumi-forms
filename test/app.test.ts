import { afterEach, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import { createApp } from "../src/app";
import { loadConfig } from "../src/config";
import { migrate, openDatabase, type AppDatabase } from "../src/database";
import { layout } from "../src/views";

const config = loadConfig({
  NODE_ENV: "test",
  PUBLIC_URL: "http://localhost:3000",
  DATABASE_PATH: ":memory:",
  SESSION_SECRET: "0123456789abcdef0123456789abcdef",
  EMAIL_FROM: "forms@example.com",
  EMAIL_PROVIDER: "discard",
  TERMS_URL: "https://example.com/terms",
  TERMS_VERSION: "1",
  PRIVACY_URL: "https://example.com/privacy",
});

let database: AppDatabase | undefined;
afterEach(() => database?.close());

function setup() {
  database = openDatabase(":memory:");
  migrate(database);
  return createApp(config, database);
}

describe("service routes", () => {
  test("renders a scoped mobile navigation", async () => {
    const page = layout(config, "Example", "<p>Example</p>");
    const styles = await Bun.file(resolve(import.meta.dir, "../public/assets/styles.css")).text();

    expect(page).toContain('class="menu-toggle" type="button" data-menu-toggle aria-label="Open navigation" aria-expanded="false" aria-controls="primary-nav"');
    expect(page).toContain('<nav id="primary-nav" aria-label="Primary">');
    expect(styles).toMatch(/#primary-nav \{\s+display: none;\s+position: fixed;/);
    expect(styles).not.toMatch(/^\s*nav \{\s+display: none;\s+position: fixed;/m);
  });

  test("reports liveness with security headers", async () => {
    const response = await setup().request("/healthz");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("x-request-id")).toMatch(/^[0-9a-f-]{36}$/);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  test("reports database readiness", async () => {
    const response = await setup().request("/readyz");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  test("rejects oversized bodies", async () => {
    const response = await setup().request("/auth/magic-link", {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: "x".repeat(65 * 1024),
    });
    expect(response.status).toBe(413);
  });

  test("serves hosted storage and policy pages", async () => {
    const app = setup();
    const pages = [
      ["/docs/data-storage", "fsn1-dc14"],
      ["/terms", "Use at your own risk"],
      ["/privacy", "Privacy policy"],
    ] as const;

    for (const [path, expected] of pages) {
      const response = await app.request(path);
      expect(response.status).toBe(200);
      const html = await response.text();
      expect(html).toContain(expected);
      if (path === "/terms" || path === "/privacy") {
        expect(html).toContain(`href="${path}" aria-current="page"`);
      }
    }

    const markdown = await app.request("/docs/data-storage.md");
    expect(markdown.status).toBe(200);
    expect(markdown.headers.get("content-type")).toContain("text/markdown");
    expect(await markdown.text()).toContain("# Data storage");
  });

  test("returns inert JSON for unknown routes", async () => {
    const response = await setup().request("/missing");
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Not found" });
  });
});
