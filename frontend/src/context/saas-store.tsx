"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createCampaignApi,
  createStudentApi,
  dispatchCampaignStepApi,
  fetchAnalyticsOverview,
  fetchCampaigns,
  fetchConversations,
  fetchTemplates,
  fetchWorkspaceConfig,
  importStudentsFileApi,
  markConversationReadApi,
  sendDirectMessageApi,
  updateWorkspaceConfigApi,
} from "@/lib/api-client";
import type {
  AnalyticsOverview,
  Campaign,
  Conversation,
  MessageTemplate,
  NavSection,
  Student,
  WorkspaceConfig,
} from "@/types/saas";

export interface NewStudentInput {
  name: string;
  phone: string;
  batch: string;
  district: string;
}

export interface CreateCampaignInput {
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
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  analytics: AnalyticsOverview | null;
  campaigns: Campaign[];
  templates: MessageTemplate[];
  conversations: Conversation[];
  workspace: WorkspaceConfig | null;
  isInitialLoading: boolean;
  backendError: string | null;
  contactsRefreshKey: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  refreshAll: () => Promise<void>;
  addStudent: (input: NewStudentInput) => Promise<void>;
  importStudentsFile: (
    file: File,
    defaultBatch: string,
    defaultDistrict?: string,
  ) => Promise<{
    added: number;
    duplicates: number;
    invalid: number;
    totalStudents: number;
  }>;
  createCampaign: (input: CreateCampaignInput) => Promise<Campaign>;
  dispatchCampaignStep: (campaignId: string) => Promise<void>;
  sendDirectMessage: (student: Student, text: string) => Promise<void>;
  openChatWithStudent: (student: Student) => Promise<void>;
  openCampaignWithTemplate: (tpl: MessageTemplate) => void;
  openCampaignWithStudents: (selected: Student[], label: string) => void;
  updateWorkspace: (
    dto: Partial<WorkspaceConfig> & { whatsappAccessToken?: string },
  ) => Promise<void>;
}

const SaasStoreContext = createContext<SaasStoreValue | null>(null);

export function SaasStoreProvider({ children }: { children: React.ReactNode }) {
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [workspace, setWorkspace] = useState<WorkspaceConfig | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [contactsRefreshKey, setContactsRefreshKey] = useState(0);

  const [activeNav, setActiveNav] = useState<NavSection>("dashboard");
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    null,
  );
  const [isImportModalOpen, setImportModalOpen] = useState(false);
  const [isCreateCampaignOpen, setCreateCampaignOpen] = useState(false);
  const [campaignPrefillTemplate, setCampaignPrefillTemplate] =
    useState<MessageTemplate | null>(null);
  const [campaignPrefillStudents, setCampaignPrefillStudents] = useState<
    Student[] | null
  >(null);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3800);
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const [overviewData, campaignsData, templatesData, convData, wsData] =
        await Promise.all([
          fetchAnalyticsOverview(30),
          fetchCampaigns(),
          fetchTemplates(),
          fetchConversations(),
          fetchWorkspaceConfig(),
        ]);
      setAnalytics(overviewData);
      setCampaigns(campaignsData);
      setTemplates(templatesData);
      setConversations(convData);
      setWorkspace(wsData);
      setBackendError(null);
      setActiveConversationId((prev) => prev ?? convData[0]?.id ?? null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unable to connect to backend API";
      setBackendError(msg);
    } finally {
      setIsInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAnalyticsOverview(30),
      fetchCampaigns(),
      fetchTemplates(),
      fetchConversations(),
      fetchWorkspaceConfig(),
    ])
      .then(([overviewData, campaignsData, templatesData, convData, wsData]) => {
        if (cancelled) return;
        setAnalytics(overviewData);
        setCampaigns(campaignsData);
        setTemplates(templatesData);
        setConversations(convData);
        setWorkspace(wsData);
        setBackendError(null);
        setActiveConversationId((prev) => prev ?? convData[0]?.id ?? null);
      })
      .catch((err) => {
        if (cancelled) return;
        const msg =
          err instanceof Error
            ? err.message
            : "Unable to connect to backend API";
        setBackendError(msg);
      })
      .finally(() => {
        if (!cancelled) setIsInitialLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const addStudent = useCallback(
    async (input: NewStudentInput) => {
      const created = await createStudentApi(input);
      setContactsRefreshKey((k) => k + 1);
      await refreshAll();
      showToast(`Saved ${created.name} (${created.studentCode}) to PostgreSQL`);
    },
    [refreshAll, showToast],
  );

  const importStudentsFile = useCallback(
    async (file: File, defaultBatch: string, defaultDistrict = "Colombo") => {
      const res = await importStudentsFileApi(
        file,
        defaultBatch,
        defaultDistrict,
      );
      setContactsRefreshKey((k) => k + 1);
      await refreshAll();
      showToast(
        `Imported ${res.added.toLocaleString()} students to Supabase (${res.duplicates} duplicates skipped)`,
      );
      return res;
    },
    [refreshAll, showToast],
  );

  const createCampaign = useCallback(
    async (input: CreateCampaignInput): Promise<Campaign> => {
      const created = await createCampaignApi(input);
      await refreshAll();
      setSelectedCampaignId(created.id);
      setActiveNav("campaigns");
      showToast(
        created.status === "SCHEDULED"
          ? `Campaign ${created.code} scheduled in database`
          : `Campaign ${created.code} launched to ${created.totalContacts.toLocaleString()} students!`,
      );
      return created;
    },
    [refreshAll, showToast],
  );

  const dispatchCampaignStep = useCallback(
    async (campaignId: string) => {
      await dispatchCampaignStepApi(campaignId);
      await refreshAll();
      showToast("Dispatched next batch & updated delivery receipts");
    },
    [refreshAll, showToast],
  );

  const sendDirectMessage = useCallback(
    async (student: Student, text: string) => {
      const res = await sendDirectMessageApi(student.id, text);
      await refreshAll();
      setActiveConversationId(student.id);
      setContactsRefreshKey((k) => k + 1);
      showToast(
        res.errorReason
          ? `Message failed: ${res.errorReason}`
          : `Message sent to ${student.name} (${res.deliveryMode})`,
      );
    },
    [refreshAll, showToast],
  );

  const openChatWithStudent = useCallback(
    async (student: Student) => {
      setConversations((prev) => {
        const exists = prev.some((c) => c.studentId === student.id);
        if (exists) return prev;
        const placeholder: Conversation = {
          id: student.id,
          studentId: student.id,
          studentName: student.name,
          studentCode: student.studentCode,
          phone: student.phone,
          batch: student.batch,
          unread: 0,
          lastTime: "New",
          messages: [],
        };
        return [placeholder, ...prev];
      });
      setActiveConversationId(student.id);
      setActiveNav("inbox");
      try {
        await markConversationReadApi(student.id);
      } catch {
        // ignore if no prior unread messages
      }
    },
    [],
  );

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

  const updateWorkspace = useCallback(
    async (dto: Partial<WorkspaceConfig> & { whatsappAccessToken?: string }) => {
      const updated = await updateWorkspaceConfigApi(dto);
      setWorkspace(updated);
      showToast("Workspace settings saved to PostgreSQL");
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
      analytics,
      campaigns,
      templates,
      conversations,
      workspace,
      isInitialLoading,
      backendError,
      contactsRefreshKey,
      toastMessage,
      showToast,
      refreshAll,
      addStudent,
      importStudentsFile,
      createCampaign,
      dispatchCampaignStep,
      sendDirectMessage,
      openChatWithStudent,
      openCampaignWithTemplate,
      openCampaignWithStudents,
      updateWorkspace,
    }),
    [
      activeNav,
      selectedCampaignId,
      isImportModalOpen,
      isCreateCampaignOpen,
      campaignPrefillTemplate,
      campaignPrefillStudents,
      activeConversationId,
      analytics,
      campaigns,
      templates,
      conversations,
      workspace,
      isInitialLoading,
      backendError,
      contactsRefreshKey,
      toastMessage,
      showToast,
      refreshAll,
      addStudent,
      importStudentsFile,
      createCampaign,
      dispatchCampaignStep,
      sendDirectMessage,
      openChatWithStudent,
      openCampaignWithTemplate,
      openCampaignWithStudents,
      updateWorkspace,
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
