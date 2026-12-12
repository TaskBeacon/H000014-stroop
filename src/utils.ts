import type { ReducedTrialRow } from "psyflow-web";

export function summarizeBlock(rows: ReducedTrialRow[], blockId: string): { accuracy: number } {
  const blockRows = rows.filter((row) => row.block_id === blockId && row.phase === "stroop_response");
  if (blockRows.length === 0) {
    return { accuracy: 0 };
  }
  const correctCount = blockRows.filter((row) => row.correct === true).length;
  return {
    accuracy: correctCount / blockRows.length
  };
}
