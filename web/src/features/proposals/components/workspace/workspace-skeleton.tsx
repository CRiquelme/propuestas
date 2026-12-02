"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { VISIBLE_ITEM_ROWS } from "@/features/proposals/lib/items/items-table-view";
import {
  WORKSPACE_CONTENT_CONTAINER_CLASS,
  WORKSPACE_EDITOR_CLASS,
  WORKSPACE_EDITOR_HEADER_CLASS,
  WORKSPACE_ITEMS_SECTION_CLASS,
  WORKSPACE_ITEMS_TOOLBAR_CLASS,
  WORKSPACE_SAVE_ROW_CLASS,
  WORKSPACE_SIDEBAR_GROUP_CLASS,
  WORKSPACE_SIDEBAR_HEADER_CLASS,
  WORKSPACE_SIDEBAR_INSET_CLASS,
  WORKSPACE_SIDEBAR_PROVIDER_CLASS,
  WORKSPACE_SIDEBAR_SKELETON_ROWS,
  WORKSPACE_TABLE_BODY_ROW_CLASS,
  WORKSPACE_TABLE_FOOTER_ROW_CLASS,
  WORKSPACE_TABLE_HEADER_ROW_CLASS,
  WORKSPACE_TABLE_SHELL_OVERFLOW_CLASS,
  WORKSPACE_TOTALS_CONTROLS_CLASS,
  WORKSPACE_TOTALS_SECTION_CLASS,
  WORKSPACE_TOTALS_SUMMARY_CLASS,
} from "@/features/proposals/lib/workspace/workspace-layout-classes";

function WorkspaceSidebarSkeleton() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className={WORKSPACE_SIDEBAR_HEADER_CLASS}>
        <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-1">
          <div className="flex min-h-8 min-w-0 items-center overflow-hidden pl-2 group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:min-h-0 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:opacity-0">
            <Skeleton className="h-5 w-28" />
          </div>
          <div className="flex items-center gap-1 group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-1">
            <Skeleton className="size-7 shrink-0 rounded-md" />
            <Skeleton className="size-7 shrink-0 rounded-md" />
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="overflow-hidden">
        <ScrollArea className="min-h-0 flex-1 overscroll-contain">
          <SidebarGroup className={WORKSPACE_SIDEBAR_GROUP_CLASS}>
            <SidebarMenu>
              {Array.from({ length: WORKSPACE_SIDEBAR_SKELETON_ROWS }, (_, index) => (
                <SidebarMenuItem key={index}>
                  <SidebarMenuSkeleton showIcon />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </ScrollArea>
      </SidebarContent>
    </Sidebar>
  );
}

function WorkspaceEditorSkeleton() {
  return (
    <div className={WORKSPACE_EDITOR_CLASS}>
      <header className={WORKSPACE_EDITOR_HEADER_CLASS}>
        <div className="flex min-w-0 flex-col gap-1">
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-9 w-24" />
        </div>
      </header>

      <section className={WORKSPACE_ITEMS_SECTION_CLASS}>
        <div className={WORKSPACE_ITEMS_TOOLBAR_CLASS}>
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-9 w-28" />
        </div>
        <div className={WORKSPACE_TABLE_SHELL_OVERFLOW_CLASS}>
          <div className={WORKSPACE_TABLE_HEADER_ROW_CLASS}>
            <div className="flex h-full items-center gap-3">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-14" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-14" />
              <Skeleton className="h-3 w-12" />
            </div>
          </div>
          {Array.from({ length: VISIBLE_ITEM_ROWS }, (_, index) => (
            <div key={index} className={WORKSPACE_TABLE_BODY_ROW_CLASS}>
              <div className="flex h-full items-center gap-3">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="size-7 shrink-0 rounded-md" />
              </div>
            </div>
          ))}
          <div className={WORKSPACE_TABLE_FOOTER_ROW_CLASS}>
            <div className="flex h-full items-center justify-between gap-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
        </div>
      </section>

      <section className={WORKSPACE_TOTALS_SECTION_CLASS}>
        <Skeleton className="h-6 w-24" />
        <div className={WORKSPACE_TOTALS_CONTROLS_CLASS}>
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
        <div className={WORKSPACE_TOTALS_SUMMARY_CLASS}>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-24" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-24" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-24" />
          </div>
        </div>
      </section>

      <div className={WORKSPACE_SAVE_ROW_CLASS}>
        <Skeleton className="h-4 w-32" />
      </div>
    </div>
  );
}

export function WorkspaceSkeleton() {
  return (
    <SidebarProvider className={WORKSPACE_SIDEBAR_PROVIDER_CLASS}>
      <div role="status" aria-busy="true" aria-live="polite" className="contents">
        <WorkspaceSidebarSkeleton />
        <SidebarInset className={WORKSPACE_SIDEBAR_INSET_CLASS}>
          <ScrollArea className="min-h-0 flex-1 overscroll-contain">
            <div className={WORKSPACE_CONTENT_CONTAINER_CLASS}>
              <div className="md:hidden">
                <Skeleton className="size-7 rounded-md" />
              </div>
              <WorkspaceEditorSkeleton />
            </div>
          </ScrollArea>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
