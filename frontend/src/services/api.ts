export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export type LoginResponse = {
  token: string;
};

export type ApiErrorResponse = {
  message?: string;
};

export type LogEntry = {
  timestamp: string;
  user?: string | null;
  src_ip: string;
  event_type: string;
  status: string;
  url: string;
  http_method?: string | null;
  status_code: string;
  user_agent: string;
  raw_message: string;
  isBurst?: boolean;
  isBurstAnomaly?: boolean;
};

export type AnomalyFinding = {
  anomaly_type: string;
  severity: string;
  confidence?: number;
  description: string;
  affected_entries?: LogEntry[];
};

export type AnalysisResult = {
  metadata?: {
    filename?: string;
    total_entries?: number;
    unique_users?: number;
    unique_src_ips?: number;
  };
  event_type_counts?: Record<string, number>;
  success_count?: number;
  failure_count?: number;
  top_active_users?: [string, number][];
  top_source_ips?: [string, number][];
  request_counts_per_min?: [string, number][];
  request_counts_per_second?: [string, number][];
  anomalies?: AnomalyFinding[];
  logs?: LogEntry[];
};

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => ({}))) as ApiErrorResponse;

  if (!response.ok) {
    throw new Error(payload.message ?? 'Request failed. Please try again.');
  }

  return payload as T;
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  });

  return parseJsonResponse<LoginResponse>(response);
}

export async function uploadLogFile(file: File, token?: string): Promise<AnalysisResult> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/upload_file`, {
    method: 'POST',
    headers: token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : undefined,
    body: formData,
  });

  return parseJsonResponse<AnalysisResult>(response);
}
