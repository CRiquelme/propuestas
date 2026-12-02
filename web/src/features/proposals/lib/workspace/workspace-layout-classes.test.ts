import { describe, expect, it } from "vitest";
import {
  WORKSPACE_CONTENT_CONTAINER_CLASS,
  WORKSPACE_SIDEBAR_HEADER_CLASS,
  WORKSPACE_SIDEBAR_PROVIDER_CLASS,
  WORKSPACE_TABLE_SHELL_CLASS,
} from "./workspace-layout-classes";

describe("workspace-layout-classes", () => {
  it("expone las clases clave del shell y del contenedor", () => {
    expect(WORKSPACE_SIDEBAR_PROVIDER_CLASS).toContain(
      "h-[calc(100svh-var(--trial-banner-height,0px))]",
    );
    expect(WORKSPACE_SIDEBAR_PROVIDER_CLASS).toContain("min-h-0");
    expect(WORKSPACE_SIDEBAR_PROVIDER_CLASS).toContain("[--sidebar-width:18rem]");
    expect(WORKSPACE_CONTENT_CONTAINER_CLASS).toContain("max-w-6xl");
    expect(WORKSPACE_CONTENT_CONTAINER_CLASS).toContain("px-4 py-6 md:px-8 md:py-11");
    expect(WORKSPACE_CONTENT_CONTAINER_CLASS).toContain("gap-6");
    expect(WORKSPACE_SIDEBAR_HEADER_CLASS).toContain("md:pt-10");
    expect(WORKSPACE_TABLE_SHELL_CLASS).toBe("rounded-md border");
  });
});
