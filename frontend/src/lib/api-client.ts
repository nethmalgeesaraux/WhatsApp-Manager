import type {
  AnalyticsOverview,
  Campaign,
  Conversation,
  MessageTemplate,
  Student,
  StudentsListResponse,
  WorkspaceConfig,
} from "@/types/saas";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:3001";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = (await res.json()) as { message?: string | string[] };
      if (Array.isArray(errBody.message)) {
        message = errBody.message.join(", ");
      } else if (errBody.message) {
        message = errBody.message;
      }
    } catch {
      // ignore JSON parse error
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export function fetchAnalyticsOverview(days = 30) {
  return apiFetch<AnalyticsOverview>(`/api/analytics/overview?days=${days}`);
}

export function fetchStudents(params: {
  search?: string;
  batch?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.batch && params.batch !== "All") qs.set("batch", params.batch);
  if (params.status && params.status !== "All") qs.set("status", params.status);
  qs.set("page", String(params.page ?? 1));
  qs.set("pageSize", String(params.pageSize ?? 25));
  return apiFetch<StudentsListResponse>(`/api/students?${qs.toString()}`);
}

export function createStudentApi(dto: {
  name: string;
  phone: string;
  batch: string;
  district: string;
}) {
  return apiFetch<Student>("/api/students", {
    method: "POST",
    body: JSON.stringify(dto),
  });
}

export function importStudentsFileApi(
  file: File,
  defaultBatch: string,
  defaultDistrict = "Colombo",
) {
  const form = new FormData();
  form.append("file", file);
  form.append("defaultBatch", defaultBatch);
  form.append("defaultDistrict", defaultDistrict);
  return apiFetch<{
    added: number;
    duplicates: number;
    invalid: number;
    totalStudents: number;
  }>("/api/students/import/file", {
    method: "POST",
    body: form,
  });
}

export function getStudentsExportUrl(params: {
  search?: string;
  batch?: string;
  status?: string;
}) {
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.batch && params.batch !== "All") qs.set("batch", params.batch);
  if (params.status && params.status !== "All") qs.set("status", params.status);
  return `${API_BASE_URL}/api/students/export?${qs.toString()}`;
}

export function fetchCampaigns(status?: string) {
  const qs = status && status !== "All" ? `?status=${encodeURIComponent(status)}` : "";
  return apiFetch<Campaign[]>(`/api/campaigns${qs}`);
}

export function fetchCampaignDetail(
  id: string,
  search?: string,
  recipientStatus?: string,
) {
  const qs = new URLSearchParams();
  if (search) qs.set("search", search);
  if (recipientStatus && recipientStatus !== "All") {
    qs.set("recipientStatus", recipientStatus);
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return apiFetch<Campaign>(`/api/campaigns/${id}${suffix}`);
}

export function createCampaignApi(dto: {
  name: string;
  audienceMode: "all" | "batches" | "custom";
  batches?: string[];
  studentIds?: string[];
  audienceTags?: string[];
  templateName?: string;
  messageBody: string;
  headerImageLabel?: string;
  ctaLabel?: string;
  scheduledFor?: string;
}) {
  return apiFetch<Campaign>("/api/campaigns", {
    method: "POST",
    body: JSON.stringify(dto),
  });
}

export function dispatchCampaignStepApi(id: string) {
  return apiFetch<Campaign>(`/api/campaigns/${id}/dispatch-step`, {
    method: "POST",
    body: JSON.stringify({ batchSize: 250 }),
  });
}

export function getCampaignReportUrl(id: string) {
  return `${API_BASE_URL}/api/campaigns/${id}/report`;
}

export function getAllCampaignsExcelUrl() {
  return `${API_BASE_URL}/api/campaigns/export/xlsx`;
}

export function fetchTemplates() {
  return apiFetch<MessageTemplate[]>("/api/templates");
}

export function fetchConversations() {
  return apiFetch<Conversation[]>("/api/inbox/conversations");
}

export function sendDirectMessageApi(studentId: string, text: string) {
  return apiFetch<{
    message: { id: string };
    deliveryMode: "CLOUD_API" | "SANDBOX";
    errorReason?: string;
  }>("/api/inbox/send", {
    method: "POST",
    body: JSON.stringify({ studentId, text }),
  });
}

export function markConversationReadApi(studentId: string) {
  return apiFetch<{ ok: boolean }>(`/api/inbox/conversations/${studentId}/read`, {
    method: "POST",
  });
}

export function fetchWorkspaceConfig() {
  return apiFetch<WorkspaceConfig>("/api/workspace");
}

export function updateWorkspaceConfigApi(
  dto: Partial<WorkspaceConfig> & { whatsappAccessToken?: string },
) {
  return apiFetch<WorkspaceConfig>("/api/workspace", {
    method: "PATCH",
    body: JSON.stringify(dto),
  });
}
