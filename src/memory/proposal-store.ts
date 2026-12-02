import { createHash, randomBytes } from "node:crypto";
import { existsSync, linkSync, mkdirSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { assertNoSymlinkedComponent } from "../qa/path-guard.js";
import { memariumHome } from "../memarium-home.js";
import type { MemoryEntry } from "./types.js";
import type { MemoryAction } from "./gate.js";
import type { TimeOrderVerdict } from "./evidence-time.js";

export interface MemoryProposal {
  proposalId: string;       // = flatTargetKey
  targetKey: string;        // live memory the change targets (supersedes ?? id)
  proposedEntryId: string;  // entry.id being written
  action: MemoryAction;     // create | update | replace (display; re-derived at apply)
  rationale: string | null;
  sourceSession: string | null;
  createdAt: string;        // ISO
  /** Observation-time order of each replacement this proposal makes, computed
   *  by memory-propose from the spool index (absent when it replaces nothing).
   *  Display only for the reviewer; approval does not re-check it. */
  evidence?: TimeOrderVerdict[];
  /** One fingerprint over every row approval can change (the proposed entry's
   *  id and the fact it supersedes), as readers saw them when the proposal was
   *  queued. memory-approve refuses to apply when any of them has changed since
   *  — or when no version was recorded (queued before 0.22.11) — unless the
   *  reviewer confirms the current version. */
  targetVersion?: string;
  /** The per-row versions behind `targetVersion` ("absent" for a row that did
   *  not exist), so a reviewer sees which row changed. */
  targetRows?: Record<string, string>;
  proposal: { entry: MemoryEntry; body: string };
}

/** Fields that say when or where an item was authored, not what it changes. */
const VOLATILE: ReadonlySet<string> = new Set(["createdAt", "updatedAt", "path", "accessCount", "lastAccess"]);

function canonical(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.keys(v as object).sort().map((k) => [k, canonical((v as Record<string, unknown>)[k])]));
  }
  return v;
}

/** Do two queued items make exactly the same change? Every field of the
 *  proposed entry (trust, scope, receipts, ranking hints included) and the
 *  body must match; only authoring timestamps, the derived path and
 *  device-local usage may differ. Anything else is a different change. */
export function sameChange(a: { entry: MemoryEntry; body: string }, b: { entry: MemoryEntry; body: string }): boolean {
  if (!a?.entry || !b?.entry || typeof a.entry !== "object" || typeof b.entry !== "object") return false;
  const strip = (e: MemoryEntry) => Object.fromEntries(Object.entries(e).filter(([k, v]) => !VOLATILE.has(k) && v !== undefined));
  const body = (x: unknown) => (typeof x === "string" ? x.replace(/\r\n/g, "\n").trim() : "");
  return JSON.stringify(canonical(strip(a.entry))) === JSON.stringify(canonical(strip(b.entry))) && body(a.body) === body(b.body);
}

/** Device-local queue dir, OUTSIDE the git repo so it never syncs/aggregates.
 *  Namespaced per session-repo so multiple repos on one device can't collide. */
export function proposalsDir(repoPath: string): string {
  const repoHash = createHash("sha256").update(resolve(repoPath)).digest("hex").slice(0, 12);
  return join(memariumHome(), "local-proposals", repoHash);
}

/** Refuse to operate if `local-proposals/` or its `<repoHash>/` subdir is a
 *  symlink, so the queue can't be redirected outside its intended location.
 *  We intentionally do NOT guard `~/.memarium` itself — a user may legitimately
 *  symlink their memarium home. */
function guardQueuePath(targetAbs: string): void {
  assertNoSymlinkedComponent(memariumHome(), targetAbs, "proposal-store");
}

/** Filesystem-safe queue key. Flattens "/" → "__" and rejects any traversal.
 *  Rejects keys already containing "__" so the mapping stays one-to-one. */
export function flatTargetKey(targetKey: string): string {
  if (targetKey.includes("__")) {
    throw new Error(`proposal-store: target key may not contain "__": ${JSON.stringify(targetKey)}`);
  }
  const flat = targetKey.split("/").join("__");
  if (flat.includes("..") || flat.includes("/") || flat.includes("\\") || flat.length === 0) {
    throw new Error(`proposal-store: unsafe target key ${JSON.stringify(targetKey)}`);
  }
  return flat;
}

/** Accept either a targetKey ("core/user-workflow") or a flat id ("core__user-workflow"). */
function fileFor(repoPath: string, idOrKey: string): string {
  const flat = idOrKey.includes("/") ? flatTargetKey(idOrKey) : flatTargetKey(idOrKey.split("__").join("/"));
  return join(proposalsDir(repoPath), `${flat}.json`);
}

/** Filesystems without hard links: fall back to an exclusive create. */
const LINK_UNSUPPORTED: ReadonlySet<string | undefined> = new Set(["EPERM", "ENOTSUP", "EOPNOTSUPP", "ENOSYS", "EXDEV", "EACCES"]);

export interface PublishResult { path: string; created: boolean; }

function readPending(file: string): MemoryProposal | null {
  try { return JSON.parse(readFileSync(file, "utf8")) as MemoryProposal; } catch { return null; }
}

/** One pending proposal per target, published without ever overwriting one.
 *  The proposal is written in full to an exclusive temp file in the queue dir
 *  and hard-linked into its slot, which fails if the slot is taken — so of two
 *  writers racing for an empty slot exactly one wins, and readers never see a
 *  half-written file. A taken slot is then compared: exactly the same change is
 *  a no-op that keeps the pending file as it is (its recorded target version
 *  and time order included, `created: false`); a different change, or an
 *  unreadable file in the slot, is refused. */
export function publishProposal(repoPath: string, p: MemoryProposal): PublishResult {
  const dir = proposalsDir(repoPath);
  const flat = flatTargetKey(p.targetKey);
  const file = join(dir, `${flat}.json`);
  guardQueuePath(file); // guards dir components AND the leaf (a symlinked <target>.json is refused)
  mkdirSync(dir, { recursive: true });
  const data = JSON.stringify(p, null, 2) + "\n";
  const tmp = join(dir, `.${flat}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`);
  writeFileSync(tmp, data, { flag: "wx" });
  try {
    try {
      linkSync(tmp, file);
      return { path: file, created: true };
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== "EEXIST") {
        if (!LINK_UNSUPPORTED.has(code)) throw err;
        try {
          writeFileSync(file, data, { flag: "wx" });
          return { path: file, created: true };
        } catch (e2) {
          if ((e2 as NodeJS.ErrnoException).code !== "EEXIST") throw e2;
        }
      }
    }
    const pending = readPending(file);
    if (pending && sameChange(pending.proposal, p.proposal)) return { path: file, created: false };
    throw new Error(
      `proposal-store: a different proposal for "${p.targetKey}" is already pending` +
      (pending ? ` (proposed entry "${pending.proposedEntryId}", queued ${pending.createdAt})` : " (its file is unreadable)") +
      ` — review it with memory-diff --id ${p.targetKey}, then memory-approve or memory-reject it before queuing another`,
    );
  } finally {
    try { unlinkSync(tmp); } catch { /* already gone */ }
  }
}

/** publishProposal, returning the slot's path. */
export function writeProposal(repoPath: string, p: MemoryProposal): string {
  return publishProposal(repoPath, p).path;
}

export function readProposal(repoPath: string, idOrKey: string): MemoryProposal | null {
  let file: string;
  try { file = fileFor(repoPath, idOrKey); } catch { return null; }
  // Guard OUTSIDE the try/catch so a symlink redirect refuses loudly rather
  // than being swallowed into a null "not found".
  guardQueuePath(file);
  if (!existsSync(file)) return null;
  try { return JSON.parse(readFileSync(file, "utf8")) as MemoryProposal; } catch { return null; }
}

export interface ProposalScan {
  proposals: MemoryProposal[];
  /** Queue files that cannot be read as a proposal with a target (torn or
   *  malformed JSON): the queue cannot be shown to be complete. */
  unreadable: string[];
}

/** Every queue file, split into readable proposals and unreadable ones. */
export function scanProposals(repoPath: string): ProposalScan {
  const dir = proposalsDir(repoPath);
  guardQueuePath(dir);
  if (!existsSync(dir)) return { proposals: [], unreadable: [] };
  const proposals: MemoryProposal[] = [], unreadable: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(".json")) continue;
    const file = join(dir, name);
    guardQueuePath(file);
    try {
      const p = JSON.parse(readFileSync(file, "utf8")) as MemoryProposal;
      if (p && typeof p.targetKey === "string" && typeof p.proposal?.entry?.id === "string") proposals.push(p);
      else unreadable.push(name);
    } catch {
      unreadable.push(name);
    }
  }
  return { proposals, unreadable };
}

export function listProposals(repoPath: string): MemoryProposal[] {
  const dir = proposalsDir(repoPath);
  guardQueuePath(dir);
  if (!existsSync(dir)) return [];
  const out: MemoryProposal[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(".json")) continue;
    const file = join(dir, name);
    guardQueuePath(file); // refuse a symlinked proposal file loudly (outside the parse try/catch)
    try { out.push(JSON.parse(readFileSync(file, "utf8")) as MemoryProposal); }
    catch { /* skip corrupt proposal file */ }
  }
  return out;
}

export function deleteProposal(repoPath: string, idOrKey: string): string | null {
  let file: string;
  try { file = fileFor(repoPath, idOrKey); } catch { return null; }
  guardQueuePath(file);
  if (!existsSync(file)) return null;
  rmSync(file);
  return file;
}
