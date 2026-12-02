import type { ArtifactTransaction } from '@/features/assistant/schemas/transaction-artifact-schemas';

export function getFlow(rows: ArtifactTransaction[]) {
  return rows.reduce(
    (flow, row) => (row.deleted ? flow : { ...flow, [row.kind]: flow[row.kind] + row.amount }),
    { income: 0, expense: 0 },
  );
}
