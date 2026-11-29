import { Text } from "@/components/text";
import type { TotalsSummaryProps } from "@/features/proposals/types";

export function TotalsSummary({ rows }: TotalsSummaryProps) {
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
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
