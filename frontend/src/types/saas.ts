export type NavSection =
  | "dashboard"
  | "contacts"
  | "campaigns"
  | "inbox"
  | "templates"
  | "analytics"
  | "connections"
  | "settings";

export type StudentStatus = "Valid" | "Opted-Out" | "Invalid";

export interface Student {
  id: string;
  studentCode: string;
  name: string;
  phone: string;
  batch: string;
  district: string;
  status: StudentStatus;
  lastMessagedAt: string;
  tags: string[];
}

export type MessageDeliveryStatus = "Sent" | "Delivered" | "Read" | "Failed";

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

export type CampaignStatus = "Completed" | "Sending" | "Scheduled" | "Draft";

export interface Campaign {
  id: string;
  code: string;
  name: string;
  status: CampaignStatus;
  createdAt: string;
  scheduledFor?: string;
  completedAt?: string;
  audienceTags: string[];
  totalContacts: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  repliedCount: number;
  failedCount: number;
  templateName: string;
  messageBody: string;
  headerImageLabel?: string;
  ctaLabel?: string;
  recipients: CampaignRecipientLog[];
}

export interface MessageTemplate {
  id: string;
  name: string;
  category: "Academic" | "Exam Alert" | "Reminder" | "Fee Notice" | "Results";
  status: "Approved" | "Pending";
  body: string;
  ctaLabel?: string;
  headerImageLabel?: string;
  usedCount: number;
}

export interface ChatMessage {
  id: string;
  sender: "admin" | "student";
  text: string;
  time: string;
  status?: MessageDeliveryStatus;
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
