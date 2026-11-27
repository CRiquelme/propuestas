import { Text } from "@/components/text";
import type { TotalsRow } from "@/features/proposals/lib/totals-view";

type Props = { rows: TotalsRow[] };

export function TotalsSummary({ rows }: Props) {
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
