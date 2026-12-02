/** Clases de layout compartidas entre WorkspaceLayout, ProposalSidebar y WorkspaceSkeleton. */

export const WORKSPACE_SIDEBAR_PROVIDER_CLASS =
  "h-[calc(100svh-var(--trial-banner-height,0px))] min-h-0 overflow-hidden [--sidebar-width:18rem]";

export const WORKSPACE_SIDEBAR_INSET_CLASS = "min-h-0 overflow-hidden bg-background";

export const WORKSPACE_CONTENT_SCROLL_CLASS = "min-h-0 flex-1 overscroll-contain";

export const WORKSPACE_CONTENT_CONTAINER_CLASS =
  "mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-8 md:py-11";

export const WORKSPACE_SIDEBAR_HEADER_CLASS =
  "gap-3 px-3 py-4 md:px-4 md:pt-10 md:pb-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0";

export const WORKSPACE_SIDEBAR_GROUP_CLASS = "px-3 py-2";

export const WORKSPACE_EDITOR_CLASS = "flex flex-col gap-6";

export const WORKSPACE_EDITOR_HEADER_CLASS =
  "flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-start sm:justify-between";

export const WORKSPACE_ITEMS_SECTION_CLASS = "flex flex-col gap-4";

export const WORKSPACE_ITEMS_TOOLBAR_CLASS =
  "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between";

export const WORKSPACE_TABLE_SHELL_CLASS = "rounded-md border";

export const WORKSPACE_TABLE_SHELL_OVERFLOW_CLASS = "rounded-md border overflow-hidden";

export const WORKSPACE_TABLE_HEADER_ROW_CLASS = "h-[2.5rem] border-b bg-muted/50 px-3";

export const WORKSPACE_TABLE_BODY_ROW_CLASS = "h-[3.25rem] border-b px-3 last:border-b-0";

export const WORKSPACE_TABLE_FOOTER_ROW_CLASS = "h-[2.75rem] bg-muted/30 px-3";

export const WORKSPACE_TOTALS_SECTION_CLASS = "grid gap-4 border-t pt-5";

export const WORKSPACE_TOTALS_CONTROLS_CLASS = "grid gap-4 sm:grid-cols-3";

export const WORKSPACE_TOTALS_SUMMARY_CLASS = "grid gap-3 sm:grid-cols-3";

export const WORKSPACE_SAVE_ROW_CLASS = "flex items-center justify-between gap-3 border-t pt-4";

/** Alturas alineadas con DataTable (`web/src/components/data-table.tsx`). */
export const WORKSPACE_TABLE_HEADER_HEIGHT_CLASS = "h-[2.5rem]";
export const WORKSPACE_TABLE_ROW_HEIGHT_CLASS = "h-[3.25rem]";
export const WORKSPACE_TABLE_FOOTER_HEIGHT_CLASS = "h-[2.75rem]";

export const WORKSPACE_SIDEBAR_SKELETON_ROWS = 3;
