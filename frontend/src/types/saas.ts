export type NavSection =
  | "dashboard"
  | "contacts"
  | "campaigns"
  | "inbox"
  | "templates"
  | "analytics"
  | "connections"
  | "settings";

export type StudentStatus = "VALID" | "OPTED_OUT" | "INVALID";

export interface Student {
  id: string;
  studentCode: string;
  name: string;
  phone: string;
  batch: string;
  district: string;
  status: StudentStatus;
  lastMessagedAt: string | null;
  createdAt: string;
}

export type MessageDeliveryStatus =
  | "QUEUED"
  | "SENT"
  | "DELIVERED"
  | "READ"
  | "FAILED";

export interface CampaignRecipientLog {
  id: string;
  studentCode: string;
  studentName: string;
  phone: string;
  batch: string;
  status: MessageDeliveryStatus;
  updatedAt: string;
  errorReason?: string;
}

export type CampaignStatus = "COMPLETED" | "SENDING" | "SCHEDULED" | "DRAFT";

export interface Campaign {
  id: string;
  code: string;
  name: string;
  status: CampaignStatus;
  createdAt: string;
  scheduledFor?: string | null;
  completedAt?: string | null;
  audienceTags: string[];
  totalContacts: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  repliedCount: number;
  failedCount: number;
  templateName: string;
  messageBody: string;
  headerImageLabel?: string | null;
  ctaLabel?: string | null;
  recipients?: CampaignRecipientLog[];
}

export interface MessageTemplate {
  id: string;
  name: string;
  category: string;
  status: "APPROVED" | "PENDING";
  body: string;
  ctaLabel?: string | null;
  headerImageLabel?: string | null;
  usedCount: number;
}

export interface ChatMessage {
  id: string;
  sender: "admin" | "student";
  text: string;
  time: string;
  status?: string;
}

export interface Conversation {
  id: string;
  studentId: string;
  studentName: string;
  studentCode: string;
  phone: string;
  batch: string;
  unread: number;
  lastTime: string;
  messages: ChatMessage[];
}

export interface DailyActivityPoint {
  dateLabel: string;
  day: string;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
}

export interface AnalyticsOverview {
  totalStudents: number;
  validStudents: number;
  optedOutStudents: number;
  invalidStudents: number;
  totalCampaigns: number;
  sendingCampaigns: number;
  scheduledCampaigns: number;
  directMessageCount: number;
  totalSent: number;
  totalDelivered: number;
  totalRead: number;
  totalReplied: number;
  totalFailed: number;
  deliveryRate: number;
  readRate: number;
  successRate: number;
  activitySeries: DailyActivityPoint[];
}

export interface StudentsListResponse {
  items: Student[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  stats: {
    total: number;
    valid: number;
    optedOut: number;
    invalid: number;
  };
  batches: Array<{ name: string; count: number }>;
}

export interface WorkspaceConfig {
  id: string;
  instituteName: string;
  connectedPhone: string;
  whatsappConnected: boolean;
  connectionMode: string;
  whatsappPhoneNumberId: string;
  hasAccessToken: boolean;
  countryPrefix: string;
  rateLimitPerMinute: number;
}
