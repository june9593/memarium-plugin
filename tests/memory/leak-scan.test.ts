import { describe, it, expect } from "vitest";
import { scanLeaks, hasBlockingLeak } from "../../src/memory/leak-scan.js";

describe("scanLeaks — machine-specific paths + secrets are blocking; SHAs/emails/GUIDs warn", () => {
  it("flags a local absolute home path as a blocking leak (Unix + Windows)", () => {
    const hits = scanLeaks("the fix is in /home/alice/repo/apps/x.py near line 40");
    expect(hits.some((h) => h.kind === "home-path" && h.severity === "high")).toBe(true);
    expect(hasBlockingLeak("see /home/bob/proj/y.ts")).toBe(true);
    // Windows home path (backslashes) — the security backstop must cover it too
    expect(hasBlockingLeak("open C:\\Users\\alice\\proj\\x.ts")).toBe(true);
    // case-insensitive: Windows/macOS FS are case-insensitive, so lowercase/mixed must still hit
    expect(hasBlockingLeak("open C:\\users\\alice\\proj\\x.ts")).toBe(true);
    expect(hasBlockingLeak("cd " + ["", "users", "alice"].join("/"))).toBe(true);
    // forward-slash Windows form (Node/tools normalize to this) is caught by the
    // Unix branch — the `:` before the Users segment clears the (?<![\w/]) anchor
    expect(hasBlockingLeak(["C:", "Users", "alice", "project"].join("/"))).toBe(true);
    // a non-Users Windows drive path is NOT a home path
    expect(hasBlockingLeak("build output at D:\\Projects\\repo\\dist")).toBe(false);
  });

  it("blocks a macOS home path under the Users directory (fictional user)", () => {
    const mac = ["", "Users", "alice"].join("/");
    expect(hasBlockingLeak(`the fix is in ${mac}/repo/apps/x.py near line 40`)).toBe(true);
    expect(hasBlockingLeak(`open file://${mac}/notes.txt`)).toBe(true);
    expect(hasBlockingLeak(`cd ${mac}`)).toBe(true);
    expect(scanLeaks(`see ${mac}/proj/y.ts`).find((h) => h.kind === "home-path")?.sample).toBe(mac);
    expect(hasBlockingLeak(`the file is src${mac}/x.ts`)).toBe(false);
  });

  it("does NOT flag repo-relative paths (those are the desired form)", () => {
    expect(scanLeaks("edit apps/service/svc/agent/tools/filesystem.py")).toEqual([]);
    expect(hasBlockingLeak("backend/services/db.py has class DBConnection")).toBe(false);
  });

  it("does NOT flag a home-directory component inside a repo-relative or HTTP URL path (boundary-anchored)", () => {
    expect(hasBlockingLeak("the file is src/home/user/file.ts")).toBe(false);
    expect(hasBlockingLeak("fetch https://cdn.example.com/home/avatars/x.png")).toBe(false);
    expect(hasBlockingLeak("config/home/settings.json")).toBe(false);
    // but a genuine absolute path (start of token) is still caught
    expect(hasBlockingLeak("path=/home/bob/proj/y.ts")).toBe(true);
  });

  it("catches a local file:// URI that embeds a real home path (not an HTTP URL)", () => {
    expect(hasBlockingLeak("open file:///home/alice/secret.txt")).toBe(true);
    expect(hasBlockingLeak("file:///home/bob/x.log")).toBe(true);
  });

  it("catches a terminal home path with no trailing slash (/home/alice, /home/bob)", () => {
    expect(hasBlockingLeak("cd " + ["", "users", "alice"].join("/"))).toBe(true);
    expect(hasBlockingLeak("the home dir is /home/bob")).toBe(true);
  });

  it("flags secret-shaped tokens as blocking", () => {
    expect(hasBlockingLeak("export TOKEN=ghp_ABCDEFGHIJKLMNOPQRST1234567890")).toBe(true); // ghp_ prefix
    expect(hasBlockingLeak("key sk-ABCdef0123456789ABCdef01")).toBe(true);
    expect(hasBlockingLeak("Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abcDEF")).toBe(true);
    expect(hasBlockingLeak("-----BEGIN RSA PRIVATE KEY-----")).toBe(true);
  });

  it("covers structured secret bodies (sk-proj-…, xoxc-…) without tripping hyphenated prose", () => {
    expect(hasBlockingLeak("OPENAI_API_KEY=sk-proj-abcDEF012_ghiJKL345mnoPQR")).toBe(true);
    expect(hasBlockingLeak("slack xoxc-1234567890-abcdefghij")).toBe(true);
    // "ask-me-…" contains the substring "sk-" but the \b anchor must not classify it
    expect(hasBlockingLeak("please ask-me-when-you-are-ready-okay-friend")).toBe(false);
  });

  it("redacts secret samples (never echoes the token) but keeps diagnostic samples for other kinds", () => {
    const secret = scanLeaks("key sk-ABCdef0123456789ABCdef01").find((h) => h.kind === "secret");
    expect(secret?.sample).toBe("[redacted]");
    expect(secret?.sample).not.toContain("ABCdef");
    const path = scanLeaks("see /home/bob/proj/y.ts").find((h) => h.kind === "home-path");
    expect(path?.sample).toContain("/home/bob"); // non-secret kinds keep the real sample
  });

  it("does NOT block normal prose / short hex / api names", () => {
    expect(hasBlockingLeak("parseDocument builds a syntax tree from tokens")).toBe(false);
    expect(hasBlockingLeak("the flag is enableFancyWidgets; color 0xFF00AA")).toBe(false);
  });

  it("flags a bare 40-hex commit SHA + email + GUID as WARN (not blocking)", () => {
    const sha = scanLeaks("fixed in 0123456789abcdef0123456789abcdef01234567");
    expect(sha.some((h) => h.kind === "commit-sha" && h.severity === "warn")).toBe(true);
    expect(hasBlockingLeak("fixed in 0123456789abcdef0123456789abcdef01234567")).toBe(false);
    // an UPPERCASE / mixed-case 40-hex SHA is still caught (case-insensitive)
    expect(scanLeaks("regressed in 0123456789ABCDEF0123456789ABCDEF01234567").some((h) => h.kind === "commit-sha")).toBe(true);
    expect(scanLeaks("ping bob@contoso.com").some((h) => h.kind === "email")).toBe(true);
    expect(scanLeaks("tenant deadbeef-1234-5678-9abc-def012345678").some((h) => h.kind === "guid")).toBe(true);
  });
});
