"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  createInitialCampaigns,
  createInitialConversations,
  generateInitialStudents,
  INITIAL_ACTIVITY_30D,
  INITIAL_TEMPLATES,
} from "@/lib/mock-data";
import { normalizePhoneNumber } from "@/lib/export-utils";
import type {
  Campaign,
  Conversation,
  DailyActivityPoint,
  MessageTemplate,
  NavSection,
  Student,
} from "@/types/saas";

export interface NewStudentInput {
  name: string;
  phone: string;
  batch: string;
  district: string;
}

export interface CreateCampaignInput {
  name: string;
  audienceTags: string[];
  targetStudents: Student[];
  templateName: string;
  messageBody: string;
  headerImageLabel?: string;
  ctaLabel?: string;
  scheduledFor?: string;
}

interface SaasStoreValue {
  activeNav: NavSection;
  setActiveNav: (nav: NavSection) => void;
  selectedCampaignId: string | null;
  setSelectedCampaignId: (id: string | null) => void;
  isImportModalOpen: boolean;
  setImportModalOpen: (open: boolean) => void;
  isCreateCampaignOpen: boolean;
  setCreateCampaignOpen: (open: boolean) => void;
  campaignPrefillTemplate: MessageTemplate | null;
  setCampaignPrefillTemplate: (tpl: MessageTemplate | null) => void;
  campaignPrefillStudents: Student[] | null;
  setCampaignPrefillStudents: (students: Student[] | null) => void;
  activeConversationId: string;
  setActiveConversationId: (id: string) => void;
  whatsappConnected: boolean;
  setWhatsappConnected: (connected: boolean) => void;
  connectedPhone: string;
  students: Student[];
  campaigns: Campaign[];
  templates: MessageTemplate[];
  conversations: Conversation[];
  activitySeries: DailyActivityPoint[];
  toastMessage: string | null;
  showToast: (msg: string) => void;
  addStudent: (input: NewStudentInput) => void;
  importStudentsBulk: (rows: NewStudentInput[]) => {
    added: number;
    duplicates: number;
    invalid: number;
  };
  createCampaign: (input: CreateCampaignInput) => Campaign;
  simulateCampaignTick: (campaignId: string) => void;
  sendDirectMessage: (student: Student, text: string) => void;
  openChatWithStudent: (student: Student) => void;
  openCampaignWithTemplate: (tpl: MessageTemplate) => void;
  openCampaignWithStudents: (selected: Student[], label: string) => void;
}

const SaasStoreContext = createContext<SaasStoreValue | null>(null);

export function SaasStoreProvider({ children }: { children: React.ReactNode }) {
  const [students, setStudents] = useState<Student[]>(() =>
    generateInitialStudents(20000),
  );
  const [campaigns, setCampaigns] = useState<Campaign[]>(() =>
    createInitialCampaigns(generateInitialStudents(600)),
  );
  const [templates] = useState<MessageTemplate[]>(INITIAL_TEMPLATES);
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    createInitialConversations(generateInitialStudents(12)),
  );
  const [activitySeries, setActivitySeries] =
    useState<DailyActivityPoint[]>(INITIAL_ACTIVITY_30D);

  const [activeNav, setActiveNav] = useState<NavSection>("dashboard");
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [isImportModalOpen, setImportModalOpen] = useState(false);
  const [isCreateCampaignOpen, setCreateCampaignOpen] = useState(false);
  const [campaignPrefillTemplate, setCampaignPrefillTemplate] =
    useState<MessageTemplate | null>(null);
  const [campaignPrefillStudents, setCampaignPrefillStudents] = useState<
    Student[] | null
  >(null);
  const [activeConversationId, setActiveConversationId] = useState("conv-1");
  const [whatsappConnected, setWhatsappConnected] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3600);
  }, []);

  const addStudent = useCallback(
    (input: NewStudentInput) => {
      const { formatted, valid } = normalizePhoneNumber(input.phone);
      setStudents((prev) => {
        const nextNum = prev.length + 1;
        const newStudent: Student = {
          id: `stu-${Date.now()}-${nextNum}`,
          studentCode: `STU-${String(nextNum).padStart(5, "0")}`,
          name: input.name.trim(),
          phone: formatted,
          batch: input.batch,
          district: input.district,
          status: valid ? "Valid" : "Invalid",
          lastMessagedAt: "Never",
          tags: [input.batch, input.district],
        };
        return [newStudent, ...prev];
      });
      showToast(`Added ${input.name} to student database`);
    },
    [showToast],
  );

  const importStudentsBulk = useCallback(
    (rows: NewStudentInput[]) => {
      let added = 0;
      let duplicates = 0;
      let invalid = 0;

      setStudents((prev) => {
        const existingPhones = new Set(prev.map((s) => s.phone));
        const inserted: Student[] = [];
        let counter = prev.length;

        for (const row of rows) {
          const { formatted, valid } = normalizePhoneNumber(row.phone);
          if (!row.name.trim() || !formatted) {
            invalid++;
            continue;
          }
          if (existingPhones.has(formatted)) {
            duplicates++;
            continue;
          }
          existingPhones.add(formatted);
          counter++;
          if (!valid) invalid++;
          added++;
          inserted.push({
            id: `stu-imp-${Date.now()}-${counter}`,
            studentCode: `STU-${String(counter).padStart(5, "0")}`,
            name: row.name.trim(),
            phone: formatted,
            batch: row.batch || "2026 A/L Physics",
            district: row.district || "Colombo",
            status: valid ? "Valid" : "Invalid",
            lastMessagedAt: "Just imported",
            tags: [row.batch || "2026 A/L Physics", row.district || "Colombo"],
          });
        }

        return [...inserted, ...prev];
      });

      showToast(
        `Imported ${added.toLocaleString()} new students (${duplicates} duplicates skipped)`,
      );
      return { added, duplicates, invalid };
    },
    [showToast],
  );

  const createCampaign = useCallback(
    (input: CreateCampaignInput): Campaign => {
      const total = input.targetStudents.length;
      const isScheduled = Boolean(input.scheduledFor);
      const initialSent = isScheduled ? 0 : Math.max(1, Math.round(total * 0.35));
      const initialDelivered = isScheduled ? 0 : Math.round(initialSent * 0.92);
      const initialRead = isScheduled ? 0 : Math.round(initialDelivered * 0.68);
      const initialFailed = isScheduled ? 0 : Math.max(0, initialSent - initialDelivered);

      const sampleRecipients = input.targetStudents.slice(0, 60).map((s, idx) => ({
        id: `rcp-${Date.now()}-${idx}`,
        studentCode: s.studentCode,
        studentName: s.name,
        phone: s.phone,
        batch: s.batch,
        status: isScheduled
          ? ("Sent" as const)
          : idx % 20 === 0
            ? ("Failed" as const)
            : idx % 3 === 0
              ? ("Read" as const)
              : ("Delivered" as const),
        updatedAt: "Just now",
        errorReason:
          !isScheduled && idx % 20 === 0
            ? "Number not registered on WhatsApp"
            : undefined,
      }));

      const nextCode = `CMP-${1028 + campaigns.length}`;
      const newCampaign: Campaign = {
        id: `cmp-${Date.now()}`,
        code: nextCode,
        name: input.name,
        status: isScheduled ? "Scheduled" : "Sending",
        createdAt: "Dec 01, 2026 • Just now",
        scheduledFor: input.scheduledFor,
        audienceTags: input.audienceTags,
        totalContacts: total,
        sentCount: initialSent,
        deliveredCount: initialDelivered,
        readCount: initialRead,
        repliedCount: isScheduled ? 0 : Math.round(initialRead * 0.08),
        failedCount: initialFailed,
        templateName: input.templateName || "Custom WhatsApp Broadcast",
        messageBody: input.messageBody,
        headerImageLabel: input.headerImageLabel,
        ctaLabel: input.ctaLabel,
        recipients: sampleRecipients,
      };

      setCampaigns((prev) => [newCampaign, ...prev]);

      if (!isScheduled) {
        setActivitySeries((prev) => {
          const copy = [...prev];
          const last = copy[copy.length - 1];
          copy[copy.length - 1] = {
            ...last,
            sent: last.sent + initialSent,
            delivered: last.delivered + initialDelivered,
            read: last.read + initialRead,
            failed: last.failed + initialFailed,
          };
          return copy;
        });
      }

      setSelectedCampaignId(newCampaign.id);
      setActiveNav("campaigns");
      showToast(
        isScheduled
          ? `Campaign ${nextCode} scheduled for ${input.scheduledFor}`
          : `Campaign ${nextCode} launched to ${total.toLocaleString()} students!`,
      );
      return newCampaign;
    },
    [campaigns.length, showToast],
  );

  const simulateCampaignTick = useCallback(
    (campaignId: string) => {
      setCampaigns((prev) =>
        prev.map((cmp) => {
          if (cmp.id !== campaignId) return cmp;
          if (cmp.status === "Completed") return cmp;

          const remaining = Math.max(0, cmp.totalContacts - cmp.sentCount);
          const batchStep =
            remaining === 0 ? 0 : Math.min(remaining, Math.max(250, Math.ceil(cmp.totalContacts * 0.28)));
          const nextSent = cmp.sentCount + batchStep;
          const nextFailed =
            cmp.failedCount + Math.round(batchStep * 0.022);
          const nextDelivered = Math.min(
            nextSent - nextFailed,
            cmp.deliveredCount + Math.round(batchStep * 0.96),
          );
          const nextRead = Math.min(
            nextDelivered,
            cmp.readCount + Math.round(nextDelivered * 0.14),
          );
          const nextReplied =
            cmp.repliedCount + Math.round(batchStep * 0.04);
          const isNowDone = nextSent >= cmp.totalContacts;

          return {
            ...cmp,
            status: isNowDone ? "Completed" : "Sending",
            completedAt: isNowDone ? "Dec 01, 2026 • Just now" : cmp.completedAt,
            sentCount: nextSent,
            deliveredCount: nextDelivered,
            readCount: nextRead,
            repliedCount: nextReplied,
            failedCount: nextFailed,
            recipients: cmp.recipients.map((r, i) =>
              r.status === "Sent" || (r.status === "Delivered" && i % 2 === 0)
                ? { ...r, status: "Read", updatedAt: "Just now" }
                : r,
            ),
          };
        }),
      );
      showToast("Updated live delivery & read receipts");
    },
    [showToast],
  );

  const sendDirectMessage = useCallback(
    (student: Student, text: string) => {
      const nowLabel = "Just now";
      setConversations((prev) => {
        const existing = prev.find((c) => c.studentId === student.id || c.phone === student.phone);
        const newMsg = {
          id: `msg-${Date.now()}`,
          sender: "admin" as const,
          text,
          time: nowLabel,
          status: "Delivered" as const,
        };
        if (existing) {
          setActiveConversationId(existing.id);
          return prev.map((c) =>
            c.id === existing.id
              ? {
                  ...c,
                  unread: 0,
                  lastTime: nowLabel,
                  messages: [...c.messages, newMsg],
                }
              : c,
          );
        }
        const created: Conversation = {
          id: `conv-${Date.now()}`,
          studentId: student.id,
          studentName: student.name,
          studentCode: student.studentCode,
          phone: student.phone,
          batch: student.batch,
          unread: 0,
          lastTime: nowLabel,
          messages: [newMsg],
        };
        setActiveConversationId(created.id);
        return [created, ...prev];
      });
      showToast(`WhatsApp message sent to ${student.name}`);
    },
    [showToast],
  );

  const openChatWithStudent = useCallback((student: Student) => {
    setConversations((prev) => {
      const existing = prev.find(
        (c) => c.studentId === student.id || c.phone === student.phone,
      );
      if (existing) {
        setActiveConversationId(existing.id);
        return prev;
      }
      const created: Conversation = {
        id: `conv-${Date.now()}`,
        studentId: student.id,
        studentName: student.name,
        studentCode: student.studentCode,
        phone: student.phone,
        batch: student.batch,
        unread: 0,
        lastTime: "New",
        messages: [],
      };
      setActiveConversationId(created.id);
      return [created, ...prev];
    });
    setActiveNav("inbox");
  }, []);

  const openCampaignWithTemplate = useCallback((tpl: MessageTemplate) => {
    setCampaignPrefillTemplate(tpl);
    setCampaignPrefillStudents(null);
    setCreateCampaignOpen(true);
  }, []);

  const openCampaignWithStudents = useCallback(
    (selected: Student[], label: string) => {
      setCampaignPrefillStudents(selected);
      setCampaignPrefillTemplate(null);
      setCreateCampaignOpen(true);
      showToast(`Selected ${selected.length.toLocaleString()} students (${label})`);
    },
    [showToast],
  );

  const value = useMemo<SaasStoreValue>(
    () => ({
      activeNav,
      setActiveNav,
      selectedCampaignId,
      setSelectedCampaignId,
      isImportModalOpen,
      setImportModalOpen,
      isCreateCampaignOpen,
      setCreateCampaignOpen,
      campaignPrefillTemplate,
      setCampaignPrefillTemplate,
      campaignPrefillStudents,
      setCampaignPrefillStudents,
      activeConversationId,
      setActiveConversationId,
      whatsappConnected,
      setWhatsappConnected,
      connectedPhone: "+94 77 450 2026",
      students,
      campaigns,
      templates,
      conversations,
      activitySeries,
      toastMessage,
      showToast,
      addStudent,
      importStudentsBulk,
      createCampaign,
      simulateCampaignTick,
      sendDirectMessage,
      openChatWithStudent,
      openCampaignWithTemplate,
      openCampaignWithStudents,
    }),
    [
      activeNav,
      selectedCampaignId,
      isImportModalOpen,
      isCreateCampaignOpen,
      campaignPrefillTemplate,
      campaignPrefillStudents,
      activeConversationId,
      whatsappConnected,
      students,
      campaigns,
      templates,
      conversations,
      activitySeries,
      toastMessage,
      showToast,
      addStudent,
      importStudentsBulk,
      createCampaign,
      simulateCampaignTick,
      sendDirectMessage,
      openChatWithStudent,
      openCampaignWithTemplate,
      openCampaignWithStudents,
    ],
  );

  return (
    <SaasStoreContext.Provider value={value}>
      {children}
    </SaasStoreContext.Provider>
  );
}

export function useSaasStore() {
  const ctx = useContext(SaasStoreContext);
  if (!ctx) {
    throw new Error("useSaasStore must be used within SaasStoreProvider");
  }
  return ctx;
}
