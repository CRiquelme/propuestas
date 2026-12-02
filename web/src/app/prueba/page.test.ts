import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("página /prueba", () => {
  it("usa WorkspaceSkeleton como fallback de Suspense", () => {
    const source = readFileSync(new URL("./page.tsx", import.meta.url), "utf8");
    expect(source).toContain("WorkspaceSkeleton");
    expect(source).toContain('from "@/features/proposals/components/workspace/workspace-skeleton"');
    expect(source).toContain("fallback={<WorkspaceSkeleton />}");
    expect(source).not.toContain("SessionSkeleton");
    expect(source).not.toContain('from "@/features/proposals/components/session/session-skeleton"');
  });
});
