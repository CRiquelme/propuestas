import { Text } from "@/components/text";
import { WORKSPACE_TOTALS_SUMMARY_CLASS } from "@/features/proposals/lib/workspace/workspace-layout-classes";
import type { TotalsSummaryProps } from "@/types";

export function TotalsSummary({ rows }: TotalsSummaryProps) {
  return (
    <dl className={WORKSPACE_TOTALS_SUMMARY_CLASS}>
      {rows.map(({ label, value }) => (
        <div key={label}>
          <Text as="dt" variant="muted">
            {label}
          </Text>
          <Text as="dd" variant="value">
            {value}
          </Text>
        </div>
      ))}
    </dl>
  );
}
