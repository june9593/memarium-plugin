import { describe, it, expect } from "vitest";
import { resolveWikiLinks } from "../../src/digest/wikilinks.js";
import type { BookIndexV2 } from "../../src/digest/book-index-v2.js";

function idx(): BookIndexV2 {
  return {
    version: 2,
    chronicles: {
      "fix-fullscreen": {
        threadId: "fix-fullscreen",
        project: "browser-demo-src",
        title: "Fix fullscreen crash",
        sessionIds: ["s1"],
        path: "book/browser-demo-src/chronicle/2026-05-13__fix-fullscreen__fix.md",
        createdAt: "2026-05-13",
        updatedAt: "2026-05-13",
        tags: [],
      } as BookIndexV2["chronicles"][string],
    },
    topics: {
      "browser-demo-src/native-ui-fullscreen": {
        topicSlug: "native-ui-fullscreen",
        project: "browser-demo-src",
        path: "book/browser-demo-src/topics/native-ui-fullscreen.md",
        createdAt: "2026-05-13",
        updatedAt: "2026-05-13",
        contributingThreads: ["fix-fullscreen"],
      },
      // same slug in a DIFFERENT project — must not win cross-project when a
      // same-project candidate exists
      "browser-demo-src/native-ui-fullscreen": {
        topicSlug: "native-ui-fullscreen",
        project: "browser-demo-src",
        path: "book/browser-demo-src/topics/native-ui-fullscreen.md",
        createdAt: "2026-05-13",
        updatedAt: "2026-05-13",
        contributingThreads: [],
      },
    },
    cards: {},
  };
}

describe("resolveWikiLinks — topic links (memarium-plugin)", () => {
  it("resolves [[topic/<slug>]] to a same-project relative path", () => {
    const { body, unresolved } = resolveWikiLinks(
      "See [[topic/native-ui-fullscreen]] for context.",
      {
        fromPath: "book/browser-demo-src/chronicle/2026-05-13__fix-fullscreen__fix.md",
        fromProject: "browser-demo-src",
        bookIndex: idx(),
      },
    );
    expect(unresolved).toEqual([]);
    // from book/browser-demo-src/chronicle/ → book/browser-demo-src/topics/native-ui-fullscreen.md
    expect(body).toContain("[native-ui-fullscreen](../topics/native-ui-fullscreen.md)");
  });

  it("prefers the link-source's own project when the slug recurs across projects", () => {
    const { body } = resolveWikiLinks(
      "[[topic/native-ui-fullscreen]]",
      {
        fromPath: "book/browser-demo-src/topics/some-other.md",
        fromProject: "browser-demo-src",
        bookIndex: idx(),
      },
    );
    // Should link to browser-demo-src's copy, not browser-demo-src's
    expect(body).toContain("native-ui-fullscreen.md)");
    expect(body).not.toContain("browser-demo-src/topics");
  });

  it("supports the alias form [[topic/<slug>|alt text]]", () => {
    const { body } = resolveWikiLinks(
      "[[topic/native-ui-fullscreen|Fullscreen UI]]",
      {
        fromPath: "book/browser-demo-src/chronicle/x.md",
        fromProject: "browser-demo-src",
        bookIndex: idx(),
      },
    );
    expect(body).toContain("[Fullscreen UI](../topics/native-ui-fullscreen.md)");
  });

  it("also accepts the [[topics/<slug>]] (plural) prefix", () => {
    const { body, unresolved } = resolveWikiLinks(
      "[[topics/native-ui-fullscreen]]",
      {
        fromPath: "book/browser-demo-src/topics/other.md",
        fromProject: "browser-demo-src",
        bookIndex: idx(),
      },
    );
    expect(unresolved).toEqual([]);
    expect(body).toContain("(native-ui-fullscreen.md)");
  });

  it("reports an unknown topic slug as unresolved and leaves the link as-is", () => {
    const { body, unresolved } = resolveWikiLinks(
      "[[topic/does-not-exist]]",
      {
        fromPath: "book/browser-demo-src/topics/x.md",
        fromProject: "browser-demo-src",
        bookIndex: idx(),
      },
    );
    expect(unresolved).toEqual(["topic/does-not-exist"]);
    expect(body).toContain("[[topic/does-not-exist]]");
  });

  it("still resolves chronicle + card links (regression guard)", () => {
    const i = idx();
    i.cards = {
      "browser-demo-src/gotcha-foo": {
        cardSlug: "gotcha-foo",
        project: "browser-demo-src",
        type: "gotcha",
        path: "book/browser-demo-src/cards/gotcha-foo.md",
        createdAt: "2026-05-13",
        updatedAt: "2026-05-13",
        tags: [],
      } as BookIndexV2["cards"][string],
    };
    const { body, unresolved } = resolveWikiLinks(
      "[[chronicle/fix-fullscreen]] and [[gotcha-foo]]",
      {
        fromPath: "book/browser-demo-src/topics/native-ui-fullscreen.md",
        fromProject: "browser-demo-src",
        bookIndex: i,
      },
    );
    expect(unresolved).toEqual([]);
    expect(body).toContain("](../chronicle/2026-05-13__fix-fullscreen__fix.md)");
    expect(body).toContain("](../cards/gotcha-foo.md)");
  });
});
