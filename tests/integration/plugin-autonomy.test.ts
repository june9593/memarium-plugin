import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { orchestrateCmd } from "../../src/digest/orchestrator.js";
import { listProjectsCmd } from "../../src/commands/list-projects.js";
import { prepareCmd } from "../../src/commands/prepare.js";

/**
 * Autonomy invariant (spec patch 1, §1):
 *   A user with only the plugin (no npm memarium on PATH, no ~/.memarium/)
 *   must be able to run /memarium end-to-end. This test plants jsonl
 *   sessions, runs orchestrate → list-projects → prepare, and asserts each
 *   produces non-empty output.
 *
 * If this test starts failing, plugin autonomy is broken — likely a missing
 * writer step or a stale assumption about config.json existing.
 */
describe("plugin autonomy (no npm CLI, no ~/.memarium/ at start)", () => {
  let fakeHome: string;
  let claudeProjectsDir: string;
  let stdoutSpy: ReturnType<typeof vi.spyOn>;
  let stdoutChunks: string[];

  beforeEach(() => {
    fakeHome = mkdtempSync(join(tmpdir(), "vbp-aut-"));
    vi.stubEnv("HOME", fakeHome);
    // Strip PATH so command -v memarium in first-run cannot accidentally
    // detect a real npm CLI installation.
    vi.stubEnv("PATH", "/usr/bin:/bin");
    claudeProjectsDir = join(fakeHome, ".claude/projects");
    mkdirSync(claudeProjectsDir, { recursive: true });
    stdoutChunks = [];
    stdoutSpy = vi.spyOn(process.stdout, "write").mockImplementation((chunk: string | Uint8Array) => {
      stdoutChunks.push(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString());
      return true;
    });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    stdoutSpy.mockRestore();
    rmSync(fakeHome, { recursive: true, force: true });
  });

  function writeFakeJsonl(projectDir: string, sessionId: string, cwd: string) {
    mkdirSync(projectDir, { recursive: true });
    const lines = [
      JSON.stringify({ type: "user", message: { role: "user", content: "fix the auth bug in the login flow" }, sessionId, cwd, timestamp: "2026-05-13T00:00:00Z" }),
      JSON.stringify({ type: "assistant", message: { role: "assistant", content: "Looking into it now, reading the auth code." }, sessionId, cwd, timestamp: "2026-05-13T00:00:01Z" }),
    ];
    writeFileSync(join(projectDir, `${sessionId}.jsonl`), lines.join("\n") + "\n");
  }

  it("orchestrate → list-projects → prepare all succeed end-to-end on a fresh machine", async () => {
    // Plant 2 sessions in the same project.
    writeFakeJsonl(join(claudeProjectsDir, "-home-test-code-src"), "ses-1", "/home/test/code/src");
    writeFakeJsonl(join(claudeProjectsDir, "-home-test-code-src"), "ses-2", "/home/test/code/src");

    // Pre-conditions: no ~/.memarium/ exists at all.
    expect(existsSync(join(fakeHome, ".memarium"))).toBe(false);

    // Step 1: orchestrate project mode.
    await orchestrateCmd({ mode: "project", cwd: "/home/test/code/src" });
    const orchestrateOut = JSON.parse(stdoutChunks.join(""));
    expect(orchestrateOut.mode).toBe("project");
    expect(orchestrateOut.project).toBe("code-src");
    expect(orchestrateOut.scan.imported).toBe(2);

    // Spool was created on demand.
    expect(existsSync(join(fakeHome, ".memarium/session-repo/raw_sessions"))).toBe(true);
    // index.json was written by plugin (this is the autonomy fix).
    expect(existsSync(join(fakeHome, ".memarium/session-repo/.memarium/index.json"))).toBe(true);
    // Plugin did NOT write config.json — that's npm CLI's territory.
    expect(existsSync(join(fakeHome, ".memarium/config.json"))).toBe(false);

    // Reset stdout for next call.
    stdoutChunks = [];

    // Step 2: list-projects must show code-src with 2 sessions.
    await listProjectsCmd();
    const listOut = JSON.parse(stdoutChunks.join(""));
    expect(listOut.projects).toBeInstanceOf(Array);
    const edgeSrc = listOut.projects.find((p: { project: string }) => p.project === "code-src");
    expect(edgeSrc).toBeDefined();
    expect(edgeSrc.totalSessions).toBeGreaterThanOrEqual(2);

    // Reset stdout.
    stdoutChunks = [];

    // Step 3: prepare must return both new sessions.
    await prepareCmd({ cwd: "/home/test/code/src" });
    const prepareOut = JSON.parse(stdoutChunks.join(""));
    expect(prepareOut.project).toBe("code-src");
    expect(prepareOut.newSessions).toBeInstanceOf(Array);
    expect(prepareOut.newSessions.length).toBe(2);
    const sessionIds = prepareOut.newSessions.map((s: { sessionId: string }) => s.sessionId).sort();
    expect(sessionIds).toEqual(["ses-1", "ses-2"]);
  });

  it("scans and prepares Codex JSONL with only the plugin installed", async () => {
    const sessionId = "019f0000-aaaa-7000-8000-0000ddddeeee";
    const codexDir = join(fakeHome, ".codex/sessions/2026/05/13");
    mkdirSync(codexDir, { recursive: true });
    writeFileSync(join(codexDir, `rollout-${sessionId}.jsonl`), [
      JSON.stringify({ timestamp: "2026-05-13T12:00:00Z", type: "session_meta", payload: {
        id: sessionId, timestamp: "2026-05-13T12:00:00Z", cwd: "/home/test/code/src",
        originator: "codex-tui", source: "cli", thread_source: "user",
      } }),
      JSON.stringify({ timestamp: "2026-05-13T12:00:01Z", type: "event_msg", payload: {
        type: "user_message", message: "add retry handling to the request path",
      } }),
      JSON.stringify({ timestamp: "2026-05-13T12:00:02Z", type: "event_msg", payload: {
        type: "agent_message", message: "I added retry handling and verified the tests.", phase: "final_answer",
      } }),
    ].join("\n") + "\n");

    await orchestrateCmd({ mode: "project", cwd: "/home/test/code/src" });
    const orchestrateOut = JSON.parse(stdoutChunks.join(""));
    expect(orchestrateOut.scan.imported).toBe(1);
    const index = JSON.parse(readFileSync(
      join(fakeHome, ".memarium/session-repo/.memarium/index.json"),
      "utf8",
    ));
    expect(index.entries[`codex:${sessionId}`].tool).toBe("codex");
    expect(existsSync(join(fakeHome, ".memarium/session-repo/raw_sessions/codex"))).toBe(true);

    stdoutChunks = [];
    await prepareCmd({ cwd: "/home/test/code/src" });
    const prepared = JSON.parse(stdoutChunks.join(""));
    expect(prepared.newSessions).toHaveLength(1);
    expect(prepared.newSessions[0]).toMatchObject({ sessionId, tool: "codex" });
  });

  it("scans VS Code Copilot Chat sessions too (regression guard for 0.1.4 bug)", async () => {
    // Plant 1 Claude Code session AND 1 Copilot Chat session.
    // Copilot's defaultStorageRoot() is platform-specific: <HOME>/Library/Application
    // Support (macOS), AppData/Roaming (Windows) or .config (Linux), then Code/User/workspaceStorage.
    // Use the legacy `chatSessions/<id>.json` format — minimal valid input.
    writeFakeJsonl(join(claudeProjectsDir, "-home-test-code-src"), "claude-ses", "/home/test/code/src");

    const wsHash = "abc123def456"; // workspace hash; arbitrary
    const appData = process.platform === "darwin" ? "Library/Application Support"
      : process.platform === "win32" ? "AppData/Roaming" : ".config";
    const wsDir = join(fakeHome, appData, "Code/User/workspaceStorage", wsHash);
    mkdirSync(join(wsDir, "chatSessions"), { recursive: true });
    // workspace.json points the Copilot session at our project cwd, so the
    // adapter's project slugification matches the Claude session's project.
    writeFileSync(
      join(wsDir, "workspace.json"),
      JSON.stringify({ folder: "file:///home/test/code/src" }),
    );
    // Minimal Copilot legacy session file. parseCopilotJson reads
    // obj.requests[]; each request has message.text + response[].
    const copilotSessionId = "copilot-ses-xyz";
    writeFileSync(
      join(wsDir, "chatSessions", `${copilotSessionId}.json`),
      JSON.stringify({
        version: 3,
        requests: [
          {
            timestamp: Date.parse("2026-05-13T10:00:00Z"),
            message: { text: "How do I add a new flag?" },
            response: [{ value: "Add it in src/cli.ts." }],
          },
        ],
      }),
    );

    // Run the FULL autonomy pipeline.
    await orchestrateCmd({ mode: "project", cwd: "/home/test/code/src" });
    const orchestrateOut = JSON.parse(stdoutChunks.join(""));
    // Both adapters fired. Imports = Claude (1) + Copilot (1).
    expect(orchestrateOut.scan.imported).toBe(2);

    // Verify both ended up in the spool, under separate tool subdirs.
    const claudeSpool = join(fakeHome, ".memarium/session-repo/raw_sessions/claude");
    const copilotSpool = join(fakeHome, ".memarium/session-repo/raw_sessions/copilot");
    expect(existsSync(claudeSpool)).toBe(true);
    expect(existsSync(copilotSpool)).toBe(true);

    // Verify the index has 2 entries with correct tool tags.
    const idx = JSON.parse(
      readFileSync(join(fakeHome, ".memarium/session-repo/.memarium/index.json"), "utf8"),
    );
    const tools = (Object.values(idx.entries) as Array<{ tool: string }>).map((e) => e.tool).sort();
    expect(tools).toEqual(["claude", "copilot"]);
  });
});
