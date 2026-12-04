import { describe, it, expect } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { decideRetroGate, retroPromptedEarlier, RETRO_REASON } from "../../src/commands/retro-gate.js";

const user = (text = "fix the sample") => ({ message: { role: "user", content: [{ type: "text", text }] } });
const call = (id: string, name: string, input: Record<string, unknown> = {}) => ({
  message: { role: "assistant", content: [{ type: "tool_use", id, name, input }] },
});
const result = (id: string, opts: { error?: boolean; stdout?: string; meta?: unknown } = {}) => ({
  message: { role: "user", content: [{ type: "tool_result", tool_use_id: id, is_error: opts.error ?? false, content: opts.stdout ?? "ok" }] },
  toolUseResult: opts.meta ?? { stdout: opts.stdout ?? "ok", stderr: "", interrupted: false },
});
const edit = () => [call("edit", "Edit", { file_path: "sample.ts" }), result("edit")];
const bash = (command: string, opts: Parameters<typeof result>[1] = {}) => [call("bash", "Bash", { command }), result("bash", opts)];
const block = (rows: any[], event = {}) => decideRetroGate(event, rows).block;
const receipt = JSON.stringify({ written: 1, superseded: 0, paths: ["memory/semantic/demo/example.md"] });

describe("decideRetroGate", () => {
  it("keeps the loop guard and exact qualified skill instruction", () => {
    expect(block([user(), ...edit()], { stop_hook_active: true })).toBe(false);
    expect(decideRetroGate({}, [user(), ...edit()]).reason).toBe(RETRO_REASON);
    expect(RETRO_REASON).toContain('skill: "memarium:memarium-retro"');
    expect(RETRO_REASON).not.toContain('skill: "memarium-retro"');
  });
  it("can be turned off with MEMARIUM_RETRO_HOOK=0 only", () => {
    const gate = (value?: string) => decideRetroGate({}, [user(), ...edit()], { MEMARIUM_RETRO_HOOK: value }).block;
    expect(gate("0")).toBe(false);
    for (const value of [undefined, "", "false", "1", " 0"]) expect(gate(value)).toBe(true);
  });
  it("closes in one sentence, never with an empty reply", () => {
    expect(RETRO_REASON).toContain("Close with one short sentence in the user's language");
    expect(RETRO_REASON).not.toContain("without another message");
    expect(RETRO_REASON).not.toContain("say so briefly");
  });
  it.each(["Edit", "Write", "NotebookEdit", "MultiEdit"])("counts completed %s", (name) => {
    expect(block([user(), call("e", name), result("e")])).toBe(true);
  });
  it.each(["Edit", "Write", "NotebookEdit", "MultiEdit"])("does not count failed %s", (name) => {
    expect(block([user(), call("e", name), result("e", { error: true })])).toBe(false);
  });
  it("does not infer completion from a missing or unrelated result", () => {
    expect(block([user(), call("e", "Edit")])).toBe(false);
    expect(block([user(), call("e", "Edit"), result("other")])).toBe(false);
  });
  it("correlates parallel results by id instead of position", () => {
    const rows = [user(), call("read", "Read"), call("e", "Edit"), result("e", { error: true }), result("read")];
    expect(block(rows)).toBe(false);
    expect(block([...rows, result("e")])).toBe(true);
  });
  it("skips read-only, empty, and prior-turn activity", () => {
    expect(block([])).toBe(false);
    expect(block([user(), ...bash("git status --short")])).toBe(false);
    expect(block([user(), ...edit(), user("explain this"), call("r", "Read"), result("r")])).toBe(false);
  });
  it("ignores isMeta pseudo-turns and preserves mutations across tool results", () => {
    expect(block([user(), ...edit(), { ...user("skill body"), isMeta: true }, ...bash("npm test")])).toBe(true);
    expect(block([user(), { ...call("e", "Edit"), isMeta: true }, result("e")])).toBe(false);
  });
  it.each([
    "git -C /tmp/demo commit -m fix",
    "cat > sample.ts <<'EOF'\nnew content\nEOF",
    "sed -i '' 's/old/new/' sample.ts",
    "python3 - <<'PY'\nfrom pathlib import Path\nfor p in [Path('a.ts'), Path('b.ts')]:\n    s = p.read_text().replace('old', 'new')\n    p.write_text(s)\nPY",
  ])("nudges on completed Bash mutation evidence: %s", (command) => {
    expect(block([user(), ...bash(command)])).toBe(true);
  });
  it("does not lose a possible write when later tests fail", () => {
    expect(block([user(), ...bash("python3 -c \"open('x', 'w').write('new')\"\nnpm test", { error: true })])).toBe(true);
    expect(block([user(), ...bash("npm test && python3 -c \"open('x', 'w').write('new')\"", { error: true })])).toBe(false);
    expect(block([user(), ...bash("npm test", { error: true })])).toBe(false);
  });
  it("uses optional confirmed commit metadata even after a later failure", () => {
    const meta = { interrupted: false, gitOperation: { commit: { kind: "committed", sha: "a".repeat(40), branch: "work" } } };
    expect(block([user(), ...bash("git commit -m fix && git push", { error: true, meta })])).toBe(true);
  });
  it("never treats a background launch as completed work", () => {
    expect(block([user(), ...bash("cat > sample.ts", { meta: { backgroundTaskId: "task-1", stdout: "launched" } })])).toBe(false);
    expect(block([user(), call("bash", "Bash", { command: "cat > sample.ts", run_in_background: true })])).toBe(false);
  });
  it("does not attach ambiguous row metadata to multiple results", () => {
    const both = { message: { role: "user", content: [
      { type: "tool_result", tool_use_id: "r", is_error: false, content: "ok" },
      { type: "tool_result", tool_use_id: "b", is_error: false, content: "ok" },
    ] }, toolUseResult: { gitOperation: { commit: { kind: "committed", sha: "a".repeat(40) } } } };
    expect(block([user(), call("r", "Read"), call("b", "Bash", { command: "npm test" }), both])).toBe(false);
  });
  it("counts successful exact retro loading as prompted, not forced persistence", () => {
    expect(block([user(), ...edit(), call("s", "Skill", { skill: "memarium:memarium-retro" }), result("s", { meta: { success: true, commandName: "memarium:memarium-retro" } })])).toBe(false);
  });
  it("does not suppress for failed, unfinished, or similarly named skills", () => {
    expect(block([user(), ...edit(), call("s", "Skill", { skill: "memarium:memarium-retro" })])).toBe(true);
    expect(block([user(), ...edit(), call("s", "Skill", { skill: "memarium:memarium-retro" }), result("s", { error: true, meta: { success: false } })])).toBe(true);
    expect(block([user(), ...edit(), call("s", "Skill", { skill: "other:memarium-retro-example" }), result("s")])).toBe(true);
  });
  it("honors explicit user refusal instead of automatically retrying retro", () => {
    for (const [name, input] of [
      ["Skill", { skill: "memarium:memarium-retro" }],
      ["Bash", { command: '"$VBP" memory-write --input draft.json' }],
    ] as const) {
      expect(block([user(), ...edit(), call("s", name, input), result("s", { error: true, stdout: "The user doesn't want to proceed with this tool use. The tool use was rejected." })])).toBe(false);
    }
    expect(block([user(), ...bash("cat > x", { error: true, stdout: "User denied this tool use." })])).toBe(false);
  });
  it("requires an actual writer invocation plus a positive receipt", () => {
    expect(block([user(), ...edit(), ...bash('node "$VBP" memory-write --input draft.json', { stdout: receipt })])).toBe(false);
    expect(block([user(), ...edit(), ...bash('"$VBP" memory-propose --input draft.json', { stdout: JSON.stringify({ proposed: 1, paths: ["queue/x.json"], targetKeys: ["semantic:demo:x"], proposedEntryIds: ["semantic/demo/x"] }) })])).toBe(false);
    expect(block([user(), ...edit(), ...bash('"$VBP" memory-write --input draft.json; false', { error: true, stdout: receipt })])).toBe(false);
  });
  it.each([
    ['grep "memory-write" source.ts', receipt],
    ['echo memory-propose', "ok"],
    ['"$VBP" memory-write --help', receipt],
    ['"$VBP" memory-write --input draft.json', JSON.stringify({ written: 0, paths: [] })],
    ['"$VBP" memory-write --input draft.json', "use memory-propose instead"],
  ])("does not accept mentions/help/empty reports as capture: %s", (command, stdout) => {
    expect(block([user(), ...edit(), ...bash(command, { stdout })])).toBe(true);
  });
  it("does not mistake a launcher exit code for background job completion", () => {
    expect(block([user(), ...bash("cat > x", { meta: { backgroundTaskId: "task-1", exitCode: 0 } })])).toBe(false);
    expect(block([user(), call("b", "Bash", { command: "cat > x", run_in_background: true }), result("b", { meta: { backgroundTaskId: "task-1" } }), result("b", { meta: { exitCode: 0 } })])).toBe(true);
  });
  it("recognizes user denial in a text-block result even when stdout is empty", () => {
    const denial = { message: { role: "user", content: [{ type: "tool_result", tool_use_id: "s", is_error: true, content: [{ type: "text", text: "User denied this tool use." }] }] }, toolUseResult: { stdout: "" } };
    expect(block([user(), ...edit(), call("s", "Skill", { skill: "memarium:memarium-retro" }), denial])).toBe(false);
  });

  // A turn of `calls` model calls (`ids` distinct responses) that edits a file.
  const work = (calls: number, ids = calls) => [user(), ...Array.from({ length: calls }, (_, i) =>
    ({ message: { id: `msg-${i % ids}`, role: "assistant", content: [{ type: "text", text: "step" }] } })), ...edit()];
  const gate = (rows: any[], env = {}, earlier = true) => decideRetroGate({}, rows, env, () => earlier).block;

  it("prompts the session's first file-changing turn, then only turns with 10+ model calls", () => {
    expect(gate(work(1), {}, false)).toBe(true);
    expect(gate(work(9))).toBe(false);
    expect(gate(work(10))).toBe(true);
    expect(gate(work(20, 5))).toBe(false); // rows of one response count once
  });
  it("lets MEMARIUM_RETRO_MIN_CALLS set the threshold; anything but digits keeps 10", () => {
    expect(gate(work(3), { MEMARIUM_RETRO_MIN_CALLS: "3" })).toBe(true);
    expect(gate(work(0), { MEMARIUM_RETRO_MIN_CALLS: "0" })).toBe(true);
    for (const value of ["", "-1", "abc", "2.5"]) expect(gate(work(9), { MEMARIUM_RETRO_MIN_CALLS: value })).toBe(false);
  });
  it("keeps refusal, capture and loaded-retro silence on long turns, and reads the transcript only when needed", () => {
    const retro = (opts: Parameters<typeof result>[1]) => [call("s", "Skill", { skill: "memarium:memarium-retro" }), result("s", opts)];
    expect(gate([...work(12), ...retro({ error: true, stdout: "User denied this tool use." })])).toBe(false);
    expect(gate([...work(12), ...bash('"$VBP" memory-write --input draft.json', { stdout: receipt })])).toBe(false);
    expect(gate([...work(12), ...retro({ meta: { success: true } })])).toBe(false);
    let scans = 0;
    const scan = () => { scans++; return true; };
    decideRetroGate({}, [user(), ...bash("git status")], {}, scan);
    decideRetroGate({}, work(12), {}, scan);
    expect(scans).toBe(0);
  });
  it("finds an earlier Stop prompt anywhere in the transcript, but not a quoted copy", () => {
    const dir = mkdtempSync(join(tmpdir(), "retro-prompted-"));
    const prompted = (...rows: unknown[]) => {
      writeFileSync(join(dir, "t.jsonl"), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
      return retroPromptedEarlier(join(dir, "t.jsonl"));
    };
    const stop = { type: "attachment", attachment: { type: "hook_blocking_error", hookEvent: "Stop", blockingError: { blockingError: RETRO_REASON } } };
    try {
      expect(prompted(stop, { message: { role: "assistant", content: "x".repeat(1024 * 1024) } }, ...work(1))).toBe(true);
      expect(prompted({ type: "user", isMeta: true, message: { role: "user", content: `Stop hook feedback:\n${RETRO_REASON}` } })).toBe(true);
      expect(prompted({ type: "system", subtype: "stop_hook_summary", hookErrors: [RETRO_REASON] })).toBe(true);
      expect(prompted(user(), result("q", { stdout: JSON.stringify(stop) }))).toBe(false);
      expect(prompted({ ...stop, attachment: { ...stop.attachment, blockingError: { blockingError: "another hook" } } })).toBe(false);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it("keeps a turn whole across an automatic compaction summary", () => {
    const steps = (n: number, tag: string) => Array.from({ length: n }, (_, i) =>
      ({ message: { id: `${tag}-${i}`, role: "assistant", content: [{ type: "text", text: "step" }] } }));
    const summary = { isCompactSummary: true, message: { role: "user", content: "This session is being continued from a previous conversation." } };
    expect(gate([user(), ...steps(6, "a"), summary, ...steps(6, "b"), ...edit()])).toBe(true);
    const denied = [call("s", "Skill", { skill: "memarium:memarium-retro" }), result("s", { error: true, stdout: "User denied this tool use." })];
    expect(gate([user(), ...edit(), ...denied, summary, ...bash("cat > x")], {}, false)).toBe(false);
  });
  it("does not count a non-Stop hook or a mere path mention as an earlier prompt", () => {
    const dir = mkdtempSync(join(tmpdir(), "retro-prompted-"));
    const prompted = (row: unknown) => { writeFileSync(join(dir, "t.jsonl"), JSON.stringify(row) + "\n"); return retroPromptedEarlier(join(dir, "t.jsonl")); };
    try {
      expect(prompted({ type: "attachment", attachment: { type: "hook_blocking_error", hookEvent: "PostToolUse", blockingError: { blockingError: RETRO_REASON } } })).toBe(false);
      expect(prompted({ type: "system", subtype: "stop_hook_summary", hookErrors: ["lint failed in skills/memarium-retro/SKILL.md"] })).toBe(false);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it("respects capture refusal even when the requested command was backgrounded", () => {
    const denied = result("capture", { error: true, stdout: "The tool use was rejected. User denied this tool use." });
    expect(block([user(), ...edit(), call("capture", "Bash", { command: '"$VBP" memory-write --input draft.json', run_in_background: true }), denied])).toBe(false);
  });

});
