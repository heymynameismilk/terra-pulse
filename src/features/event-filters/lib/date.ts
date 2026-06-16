export function toInput(ms?: number): string {
  return ms !== undefined ? new Date(ms).toISOString().slice(0, 10) : "";
}

export function parseInput(value: string, endOfDay: boolean): number | null {
  if (!value) return null;
  const ms = Date.parse(`${value}T${endOfDay ? "23:59:59" : "00:00:00"}Z`);
  return Number.isNaN(ms) ? null : ms;
}
