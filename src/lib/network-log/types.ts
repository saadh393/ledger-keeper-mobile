export type NetworkLogEntry = {
  id: string;
  at: number;
  method: string;
  path: string;
  status: number | null;
  durationMs: number | null;
  error: string | null;
  requestId: string | null;
};
